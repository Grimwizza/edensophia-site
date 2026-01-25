# Eden Sophia Studio - Landing Page

A colorful, bold, and artsy landing page for Eden's artwork portfolio.

## 🎨 Features

- **Vibrant Design**: Purple, pink, orange, and cyan gradients
- **Mobile-Friendly**: Fully responsive design
- **Instagram Integration**: Links to @edensophia.studio
- **Animated Elements**: Smooth scroll animations and floating gradient blobs
- **Future-Ready**: Easy to add shop section when ready

## 📁 File Structure

```
new-site/
├── index.html      # Main landing page
├── styles.css      # All styling
├── script.js       # Animations and interactivity
├── images/         # Add artwork images here
│   └── README.md   # Image guidelines
└── README.md       # This file
```

## 🖼️ Adding Images

1. Add images to the `/images` folder:
   - `hero.jpg` - Main hero artwork (1200x800px)
   - `work-1.jpg` through `work-4.jpg` - Featured pieces
   - `eden.jpg` - Photo for About section

2. In `index.html`, find and uncomment the `<img>` tags:
   ```html
   <!-- Change this: -->
   <div class="hero-image-placeholder">...</div>
   <!-- <img src="images/hero.jpg" alt="..."> -->
   
   <!-- To this: -->
   <!-- <div class="hero-image-placeholder">...</div> -->
   <img src="images/hero.jpg" alt="Featured artwork by Eden Sophia">
   ```

## 🚀 Deploying to GitHub Pages (FREE)

### Step 1: Update Your Repository

```bash
# Navigate to project folder
cd /Users/benluebbert/Desktop/edensophia

# Replace old site with new site (backup first if needed!)
# rm -rf site-backup && mv site site-backup
# mv new-site site

# Or deploy new-site directly - adjust your GitHub Pages settings
```

### Step 2: Configure GitHub Pages

1. Go to your repo: https://github.com/Grimwizza/edensophia-site
2. Click **Settings** → **Pages**
3. Under "Source", select the branch and folder containing your site
4. Save

### Step 3: Configure Custom Domain

1. In GitHub Pages settings, add your custom domain: `edensophia.studio`
2. Create a `CNAME` file in your site root with content: `edensophia.studio`
3. Update your DNS records (at your domain registrar):
   
   **For apex domain (edensophia.studio):**
   ```
   Type: A
   Host: @
   Points to:
     185.199.108.153
     185.199.109.153
     185.199.110.153
     185.199.111.153
   ```
   
   **For www subdomain:**
   ```
   Type: CNAME
   Host: www
   Points to: grimwizza.github.io
   ```

4. Enable "Enforce HTTPS" in GitHub Pages settings

## 📱 Creating the Instagram Account

1. Download Instagram on Eden's phone
2. Create account: `@edensophia.studio`
3. Set up as "Creator" account (allows insights/analytics)
4. Add link to website in bio: `edensophia.studio`
5. Start posting artwork with hashtags!

## 🛒 Adding a Shop Later

When Eden is ready to sell prints/originals:

1. Create a free Gumroad account at gumroad.com
2. Add products (prints, originals, commissions)
3. Uncomment the shop section in `index.html`
4. Add "Buy" buttons that link to Gumroad products

## 💡 Customization

### Change Colors
Edit the CSS variables in `styles.css`:
```css
:root {
    --primary: #7c3aed;        /* Main purple */
    --secondary: #ec4899;       /* Hot pink */
    --accent: #06b6d4;          /* Cyan */
    --accent-alt: #f59e0b;      /* Amber/orange */
}
```

### Update Bio Text
Edit the text directly in `index.html`

### Change Instagram Handle
Search and replace `edensophia.studio` in `index.html`

---

Made with 💜 for Eden Sophia Studio
