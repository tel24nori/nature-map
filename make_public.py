#!/usr/bin/env python3
"""公開用（閲覧専用）index.html を編集版から生成する。
- 資産パスを ../ に調整
- 追加ボタンを隠し、詳細の編集・削除ボタンを出さない
- スポットデータをサーバー上の spots.json から読み込む（開くたびに最新化）
"""
import pathlib

BASE = pathlib.Path.home() / "workspace/nature-map-app"
src = (BASE / "index.html").read_text(encoding="utf-8")

src = src.replace('href="manifest.webmanifest"', 'href="../manifest.webmanifest"')
src = src.replace('https://tel24nori.github.io/nature-map/?posted=1',
                  'https://tel24nori.github.io/nature-map/public/?posted=1')
src = src.replace('href="lib/leaflet.css"', 'href="../lib/leaflet.css"')
src = src.replace('src="lib/leaflet.js"', 'src="../lib/leaflet.js"')
src = src.replace("'photos/", "'../photos/")
src = src.replace("navigator.serviceWorker.register('sw.js')",
                  "navigator.serviceWorker.register('../sw.js')")
src = src.replace('href="icons/', 'href="../icons/')
# 公開版の localStorage キーを編集版と分離する（同一オリジンでストレージを共有するため、
# 同じキーだと公開版の saveSpots が編集版のデータを上書きしてしまう）
src = src.replace("'shizen-map-spots-v1'", "'shizen-map-spots-public-v1'")
src = src.replace("'shizen-map-favs-v1'", "'shizen-map-favs-public-v1'")
src = src.replace("'shizen-map-init-v1'", "'shizen-map-init-public-v1'")
src = src.replace('</style>', '#btn-add{display:none!important}\n</style>')
src = src.replace(
    "+'<button class=\"btn ghost\" id=\"d-edit\">編集する</button>'\n"
    "+'<button class=\"btn danger\" id=\"d-del\">削除する</button></div>';",
    "+'</div>';")
src = src.replace(
    "$('d-edit').addEventListener('click', function(){ closeDetail(); openForm(s.id);});",
    "var de=$('d-edit'); if(de) de.addEventListener('click', function(){ closeDetail(); openForm(s.id);});")
src = src.replace(
    "$('d-del').addEventListener('click', function(){",
    "var dd=$('d-del'); if(dd) dd.addEventListener('click', function(){")

remote_fetch = """
/* 公開版：スポットはサーバーの spots.json を正とする（開くたびに最新化） */
fetch('../spots.json', {cache:'no-store'}).then(function(r){ return r.json(); }).then(function(list){
  if(!Array.isArray(list) || !list.length) return;
  list.forEach(function(s){
    if(Array.isArray(s.photos)) s.photos = s.photos.map(function(p){
      return (p.indexOf('http')===0 || p.indexOf('data:')===0 || p.indexOf('../')===0) ? p : '../' + p;
    });
  });
  spots = list; saveSpots(spots); renderAll();
}).catch(function(){});
"""
anchor = "var spots=loadSpots(), favs=loadFavs();"
assert anchor in src
src = src.replace(anchor, anchor + remote_fetch)

(BASE / "public" / "index.html").write_text(src, encoding="utf-8")
print("public/index.html regenerated")
