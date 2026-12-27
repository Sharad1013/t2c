from config import get_vector_store
from main import SEARCH_K

# (role, question, text that must appear in the retrieved chunks)
CASES = [
    ("user", "How many coins do I get for metal?", "Metal: 20 coins"),
    ("user", "How many coins do I get for plastic?", "Plastic: 15 coins"),
    ("user", "coins for old newspapers", "Paper & Cardboard: 12 coins"),
    ("user", "what do i get for old bottles?", "Glass: 10 coins"),
    ("user", "reward for kitchen waste", "Organic: 8 coins"),
    ("user", "Do heavier bags earn more coins?", "weight does not change"),
    ("user", "Where do I find my OTP?", "6-digit"),
    ("admin", "How do I approve an inspector?", "Update status"),
]

store = get_vector_store()
passed = 0
for role, question, expected in CASES:
    docs = store.similarity_search(question, k=SEARCH_K, filter={"audience": role})
    found = any(expected in doc.page_content for doc in docs)
    passed += found
    print("PASS" if found else "FAIL", f"[{role}] {question}")
print(f"\n{passed}/{len(CASES)} passed")