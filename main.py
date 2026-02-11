import requests
import webview
from bs4 import BeautifulSoup
import pandas as pd
import json

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36'
}
base_url = "https://sas.am"
base_url_food = "https://sas.am/food"
query_pattern = "/search/?SORTBY=RELEVANSE&q="

class AppAPI:
    def query_in_market(self, market_type, name_or_number, offset=0):
        import urllib.parse
        encoded_query = urllib.parse.quote(name_or_number)
        
        match market_type:
            case "market":
                base = base_url
            case "food":
                base = base_url_food
            case _:
                return []
        
        # Build URL with pagination
        url = base + query_pattern + encoded_query
        if offset > 0:
            url += f"&offset={offset}"
        
        try:
            r = requests.get(url, headers=headers)
            soup = BeautifulSoup(r.text, 'html.parser')
            products = soup.find_all('div', class_="catalog__col")
            
            filtered_products = []
            for product in products:
                try:
                    # Find product name
                    product_name = product.find('div', class_="product__name hidden-sm")
                    if not product_name:
                        product_name = product.find('div', class_="product__name")
                    
                    # Find image - look for v-picture element with :sources attribute
                    v_picture = product.find('v-picture')
                    icon_src = None
                    if v_picture and v_picture.get(':sources'):
                        try:
                            sources = json.loads(v_picture.get(':sources'))
                            icon_src = base_url + sources.get('middle', sources.get('small', ''))
                        except:
                            pass
                    
                    # Find price
                    price = product.find('span', class_="price__text")
                    
                    # Find link
                    link = product.find('a', class_="product__images")
                    if not link:
                        link = product.find('a', class_="product__cover-link")
                    link_url = link.get('href') if link else None
                    
                    # Skip if missing essential data
                    if not product_name or not link_url:
                        continue
                    
                    # Get English name and product code
                    product_name_en = None
                    product_code = None
                    try:
                        # Build the correct URL for product detail page
                        # Market products: /catalog/... -> /en/catalog/...
                        # Food products: /food/catalog/... -> /food/en/catalog/...
                        if link_url.startswith('/food'):
                            # Food: /food/catalog/... -> /food/en/catalog/...
                            detail_url = base_url + link_url.replace('/food/', '/food/en/')
                        else:
                            # Market: /catalog/... -> /en/catalog/...
                            detail_url = base_url + "/en" + link_url
                        
                        r_2 = requests.get(detail_url, headers=headers, timeout=5)
                        soup2 = BeautifulSoup(r_2.text, 'html.parser')
                        product_name_en = soup2.find('h1', class_="card__title")
                        if not product_name_en:
                            product_name_en = soup2.find('h1')
                        product_code = soup2.find('span', class_="card__code-value")
                    except:
                        pass
                    
                    filtered_products.append({
                        "product_name": product_name.text.strip() if product_name else "",
                        "product_name_en": product_name_en.text.strip() if product_name_en else "",
                        "product_code": product_code.text.strip() if product_code else "",
                        "icon": icon_src or "",
                        "price": price.text.strip() if price else "",
                        "link": base_url + link_url
                    })
                except Exception as e:
                    continue
            
            return filtered_products
        except Exception as e:
            return []
    
    def export_to_xlsx(self, data):
        """
        Export JSON data to an XLSX file with file save dialog.
        
        Args:
            data: JSON string containing the data to export
        
        Returns:
            str: Path to the created file or error message
        """
        import tkinter as tk
        from tkinter import filedialog
        
        try:
            # Parse JSON string to Python object
            parsed_data = json.loads(data)
            
            # Create DataFrame from the data
            df = pd.DataFrame(parsed_data)
            
            # Open file save dialog
            root = tk.Tk()
            root.withdraw()  # Hide the main window
            root.attributes('-topmost', True)  # Bring dialog to front
            
            filename = filedialog.asksaveasfilename(
                defaultextension=".xlsx",
                filetypes=[("Excel files", "*.xlsx"), ("All files", "*.*")],
                title="Save Excel file",
                initialfile="products.xlsx"
            )
            
            if not filename:
                return "Export cancelled"
            
            # Export to Excel file
            df.to_excel(filename, index=False, engine='openpyxl')
            
            return f"Successfully exported to {filename}"
        except json.JSONDecodeError as e:
            return f"Error: Invalid JSON data - {e}"
        except Exception as e:
            return f"Error: {e}"
        
import os

# Get the path to the frontend dist folder
dist_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'frontend', 'dist', 'index.html')

window = webview.create_window('SAS Product Search', f"file:///{dist_path.replace(os.sep, '/')}", js_api=AppAPI())

if __name__ == '__main__':
    webview.start()