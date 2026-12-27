from config import get_vector_store

store = get_vector_store()

tests = [
    ("user", "How many coins do I get for plastic?"),
    ("inspector", "How much will I earn for a 6 kg pickup?"),
    ("admin", "How do I make a resale listing live?"),
    ("user", "How do I approve an inspector?"),  # must NOT return admin content
]

for role, question in tests:
    print(f"\n[{role}] {question}")
    results = store.similarity_search_with_score(question, k = 3, filter={"audience": role})
    for doc, distance in results:
        print(f"  {distance:.3f}  {doc.metadata['source']} > {doc.metadata['section']}")