import io

path = 'd:/DS_Photography/index.html'
with io.open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Add state.js
if './public/state.js' not in text:
    text = text.replace(
        '<script src="https://unpkg.com/lucide@latest"></script>',
        '<script src="https://unpkg.com/lucide@latest"></script>\n  <script src="./public/state.js"></script>'
    )

# 2. Add Client Login & Studio Admin to Desktop Nav
old_nav_item = '<a href="#contact" class="hover:text-luxury-gold transition-colors py-1">Contact</a>'
new_nav_item = (
    '<a href="#contact" class="hover:text-luxury-gold transition-colors py-1">Contact</a>\n'
    '          <a href="portal.html" class="text-luxury-gold border-b border-luxury-gold/50 hover:text-white transition-colors py-1 flex items-center gap-1 font-semibold"><i data-lucide="lock" class="w-3 h-3"></i> Client Login</a>\n'
    '          <a href="admin.html" class="text-luxury-champagne/70 hover:text-luxury-gold transition-colors py-1 flex items-center gap-1 font-medium"><i data-lucide="shield" class="w-3 h-3 text-luxury-gold"></i> Studio Admin</a>'
)
if old_nav_item in text and 'portal.html' not in text:
    text = text.replace(old_nav_item, new_nav_item, 1)

# 3. Add to top header strip
old_insta = '<a href="https://instagram.com/ds_photography_trichy"'
new_insta = (
    '<a href="portal.html" class="hover:text-luxury-gold text-luxury-gold transition-colors flex items-center gap-1.5 font-medium px-2 py-0.5 bg-luxury-gold/10 border border-luxury-gold/30 rounded"><i data-lucide="user" class="w-3.5 h-3.5"></i><span>Client Portal</span></a>'
    '<span class="text-white/20">|</span>'
    '<a href="admin.html" class="hover:text-white text-luxury-champagne transition-colors flex items-center gap-1.5 font-medium px-2 py-0.5 bg-white/5 border border-white/10 rounded hidden sm:flex"><i data-lucide="shield" class="w-3.5 h-3.5 text-luxury-gold"></i><span>Studio Admin</span></a>'
    '<span class="text-white/20">|</span>'
    '<a href="https://instagram.com/ds_photography_trichy"'
)
if old_insta in text:
    text = text.replace(old_insta, new_insta, 1)

with io.open(path, 'w', encoding='utf-8') as f:
    f.write(text)

print('Update successful!')
