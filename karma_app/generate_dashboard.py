import json
import os

LOG_FILE = "decisions_log.json"
OUTPUT_FILE = "dashboard.html"

def generate():
    if not os.path.exists(LOG_FILE):
        print("No decisions logged yet. Run 'karma log' or 'karma sync' first.")
        return

    with open(LOG_FILE, "r") as f:
        entries = json.load(f)

    nodes_js = []
    for i, entry in enumerate(entries):
        color = "#22c55e" if entry["status"] == "ACTIVE" else "#94a3b8"
        label = entry["summary"][:60] + ("..." if len(entry["summary"]) > 60 else "")
        nodes_js.append(f'{{ id: {i}, label: "{label}", color: "{color}", status: "{entry["status"]}" }}')

    nodes_str = ",\n        ".join(nodes_js)

    html = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Karma Decision Dashboard</title>
<style>
  body {{ font-family: -apple-system, sans-serif; background: #0f172a; color: #e2e8f0; margin: 0; padding: 40px; }}
  h1 {{ font-size: 28px; margin-bottom: 4px; }}
  .subtitle {{ color: #94a3b8; margin-bottom: 32px; }}
  .grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }}
  .card {{ background: #1e293b; border-radius: 12px; padding: 16px 20px; border-left: 4px solid; }}
  .card .status {{ font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 8px; }}
  .card .summary {{ font-size: 15px; line-height: 1.4; }}
  .legend {{ margin-top: 32px; display: flex; gap: 24px; font-size: 13px; color: #94a3b8; }}
  .dot {{ display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 6px; }}
</style>
</head>
<body>
  <h1>🧠 Karma Decision Dashboard</h1>
  <div class="subtitle">A memory of engineering decisions, built on Cognee</div>
  <div class="grid" id="grid"></div>
  <div class="legend">
    <span><span class="dot" style="background:#22c55e"></span>Active</span>
    <span><span class="dot" style="background:#94a3b8"></span>Superseded</span>
  </div>

<script>
  const nodes = [
        {nodes_str}
  ];

  const grid = document.getElementById('grid');
  nodes.forEach(n => {{
    const card = document.createElement('div');
    card.className = 'card';
    card.style.borderLeftColor = n.color;
    card.innerHTML = `<div class="status" style="color:${{n.color}}">${{n.status}}</div><div class="summary">${{n.label}}</div>`;
    grid.appendChild(card);
  }});
</script>
</body>
</html>"""

    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        f.write(html)

    print(f"Dashboard generated: {OUTPUT_FILE}")

if __name__ == "__main__":
    generate()