from PIL import Image, ImageDraw, ImageFont

# Create simple placeholder icons
sizes = [16, 48, 128]
for size in sizes:
    img = Image.new('RGB', (size, size), color='#6366f1')
    draw = ImageDraw.Draw(img)
    
    # Draw a simple credit card shape
    if size >= 48:
        margin = size // 8
        draw.rectangle(
            [margin, size//3, size-margin, 2*size//3],
            fill='white',
            outline='#4f46e5',
            width=2
        )
    
    img.save(f'icon{size}.png')
    print(f'Created icon{size}.png')

print('✓ Icons created!')
