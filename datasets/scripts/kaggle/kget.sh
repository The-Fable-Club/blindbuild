# usage: kget.sh owner/dataset file outdir  -> downloads (unzipping if zipped); retries on 429
# Needs a Kaggle API token. In our build environment a proxy added it; elsewhere add
#   -H "Authorization: Bearer $KAGGLE_API_TOKEN" to the curl line. Kaggle allows a limited number
#   of downloads per hour: run rail_one.sh with xargs -P 1 or 2.
r="$1"; f="$2"; o="$3"; mkdir -p "$o"; enc=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1],safe=''))" "$f")
t="$o/.dl.$$"
for i in 1 2 3 4 5 6 7 8; do
  code=$(curl -sL -o "$t" -w "%{http_code}" "https://www.kaggle.com/api/v1/datasets/download/$r/$enc")
  [ "$code" = "200" ] && break
  sleep $((i*i*3))
done
[ "$code" = "200" ] || { rm -f "$t"; echo "FAIL $code $f" >&2; exit 1; }
if file "$t" | grep -q "Zip archive"; then (cd "$o" && unzip -oq "$(basename $t)" && rm -f "$(basename $t)"); else mv "$t" "$o/$(basename "$f")"; fi
