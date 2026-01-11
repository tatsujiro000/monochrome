#!/bin/bash

# SVGからPNGを生成するスクリプト
# このスクリプトを実行するには、Inkscapeがインストールされている必要があります
# または、他のSVG→PNG変換ツールを使用してください

# 通常アイコン
for size in 16 48 128; do
  echo "Generating icon${size}.png..."
  
  # Inkscapeがインストールされている場合
  if command -v inkscape &> /dev/null; then
    inkscape -w $size -h $size images/icon.svg -o images/icon${size}.png
  else
    echo "Inkscapeが見つかりません。手動でアイコンを生成してください。"
    echo "SVGファイルをブラウザで開き、スクリーンショットを撮るか、オンラインツールを使用してください。"
  fi
done

# アクティブアイコン
for size in 16 48 128; do
  echo "Generating icon${size}_active.png..."
  
  # Inkscapeがインストールされている場合
  if command -v inkscape &> /dev/null; then
    inkscape -w $size -h $size images/icon_active.svg -o images/icon${size}_active.png
  else
    echo "Inkscapeが見つかりません。手動でアイコンを生成してください。"
    echo "SVGファイルをブラウザで開き、スクリーンショットを撮るか、オンラインツールを使用してください。"
  fi
done

echo "アイコン生成が完了しました（または手動で生成する必要があります）。" 