import re

import yaml
from langchain_core.documents import Document
from langchain_text_splitters import MarkdownHeaderTextSplitter,RecursiveCharacterTextSplitter

from config import KNOWLEDGE_DIR, get_vector_store

VALID_AUDIENCES = {
    "user", 
    "inspector", 
    "admin"
}

section_splitter = MarkdownHeaderTextSplitter(
    headers_to_split_on = [
    (
    "##",
    "section"
    )]
)

size_splitter = RecursiveCharacterTextSplitter(
    chunk_size = 1200,
    chunk_overlap = 150
)

def load_chunks(path) -> list[Document]:
    # 1. separate the "--- ... ---" header from the actual text
    _, front_matter, body = path.read_text(encoding="utf-8").split("---", 2)
    meta = yaml.safe_load(front_matter)
    if meta["audience"] not in VALID_AUDIENCES:
        raise ValueError(f"{path.name}: invalid audience {meta['audience']!r}")

    # 2. never let unfinished notes reach a user
    body, todo_count = re.subn(r"\[TODO:[^\]]*\]", "", body)
    if todo_count:
        print(f"  ! {path.name}: {todo_count} TODO(s) skipped, fill them in later")

    # 3. one chunk per "##" section, long sections are split further
    sections = section_splitter.split_text(body)
    chunks = size_splitter.split_documents(sections)

    # 4. add the title to the text, and the metadata we will filter on
    for chunk in chunks:
        section = chunk.metadata.get("section", "Introduction")
        chunk.page_content = f"{meta['title']} > {section}\n\n{chunk.page_content}"
        chunk.metadata = {
            "audience": meta["audience"],
            "section": section,
            "source": path.name,
        }
    return chunks

def main():
    all_chunks = []
    for path in sorted(KNOWLEDGE_DIR.glob("*.md")):
        chunks = load_chunks(path)
        print(f"{path.name}: {len(chunks)} chunks")
        all_chunks.extend(chunks)

    store = get_vector_store()
    store.reset_collection() # start clean, so re-running never creates duplicates
    store.add_documents(all_chunks)
    print(f"Stored {len(all_chunks)} chunks")


if __name__ == "__main__":
    main()