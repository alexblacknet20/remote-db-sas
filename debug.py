import requests
from bs4 import BeautifulSoup
import json
import sys
import io

# Force UTF-8 output
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

# Test food product URL - try without /en prefix
headers = {'User-Agent': 'Mozilla/5.0'}

# First get a food product
r = requests.get('https://sas.am/food/search/?SORTBY=RELEVANSE&q=bread', headers=headers)
soup = BeautifulSoup(r.text, 'html.parser')
products = soup.find_all('div', class_="catalog__col")

if products:
    link = products[0].find('a', class_="product__images")
    if link:
        href = link.get('href')
        print(f"Product link: {href}")
        
        # Try Russian version (default)
        ru_url = "https://sas.am" + href
        print(f"Trying RU URL: {ru_url}")
        r2 = requests.get(ru_url, headers=headers)
        soup2 = BeautifulSoup(r2.text, 'html.parser')
        
        # Find product name
        title = soup2.find('h1', class_="card__title")
        if title:
            print(f"Title found: YES")
        
        title = soup2.find('h1')
        if title:
            print(f"H1 found: YES")
        
        # Find product code
        code = soup2.find('span', class_="card__code-value")
        if code:
            print(f"Code found: YES")
        
        # Check all classes containing 'code'
        all_elements = soup2.find_all(True)
        for el in all_elements:
            classes = el.get('class', [])
            if classes and any('code' in c.lower() for c in classes):
                print(f"Found element with code class: {classes}")
        
        # Save the HTML
        with open('food_product_ru.html', 'w', encoding='utf-8') as f:
            f.write(soup2.prettify())
        print("Saved to food_product_ru.html")
