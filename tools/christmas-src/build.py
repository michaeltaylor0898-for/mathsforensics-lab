import pathlib
d=pathlib.Path('/home/claude/xmas')
html=f'''<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>The Christmas Caper · Maths Forensics</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@600;800&family=Josefin+Sans:wght@400;600;700&family=JetBrains+Mono:wght@500;700&display=swap">
<style>
{(d/'style.css').read_text()}
</style>
</head>
<body>
<script>
{(d/'data.js').read_text()}
{(d/'app.js').read_text()}
</script>
</body>
</html>
'''
out=pathlib.Path('/home/claude/mathsforensics-lab/site/lab/christmas/index.html'); out.parent.mkdir(parents=True,exist_ok=True); out.write_text(html); print(len(html))
