# 기존 실행 방법 호환: python3 scripts/make-icons.py
# 승인 시안의 원본 이미지에서 생성하며, npm install 후 실행한다.
from pathlib import Path
import subprocess

subprocess.run(['node', str(Path(__file__).with_suffix('.mjs'))], check=True)
