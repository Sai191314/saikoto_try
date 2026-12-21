import os, re

base = r'C:\Users\adkar\OneDrive\Desktop\SaiKoto!'
pages = [
    'index.html', 'about.html', 'animated-tutorials.html', 'curriculum.html',
    'explore.html', 'hiragana.html', 'katakana.html', 'kanji.html',
    'vocabulary.html', 'jlpt-study.html', 'practice.html', 'profile.html'
]

for pg in pages:
    path = os.path.join(base, pg)
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Remove single-line navbar/footer links
    content = re.sub(r'\n\s*<a href="animated-tutorials\.html">.*?</a>\n', '\n', content)

    # Remove index.html lab card (multi-line)
    if pg == 'index.html':
        content = re.sub(
            r'\n        <!-- ANIMATED TUTORIALS -->\n        <a href="animated-tutorials\.html" class="lab-card"[^>]*>.*?</a>\n',
            '\n', content, flags=re.DOTALL
        )

    # Remove curriculum mode tab
    if pg == 'curriculum.html':
        content = re.sub(
            r'\n            <a href="animated-tutorials\.html" class="curriculum-mode-tab"[^>]*>.*?</a>\n',
            '\n', content
        )

    # Remove jlpt-study cat-btn-lab link
    if pg == 'jlpt-study.html':
        content = re.sub(
            r'\n                    <a href="animated-tutorials\.html" class="cat-btn-lab"[^>]*>.*?</a>\n',
            '\n', content
        )

    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f'{pg}: processed')

# Delete the animated-tutorials.html file itself
tutorials_path = os.path.join(base, 'animated-tutorials.html')
if os.path.exists(tutorials_path):
    os.remove(tutorials_path)
    print('Deleted animated-tutorials.html')

print('Done')
