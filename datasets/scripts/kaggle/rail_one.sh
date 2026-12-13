n="$1"; W=${RAIL_DIR:-raw/rail}; o="$W/dl/$n"; mkdir -p "$o"
[ -f "$W/f/$n.csv" ] && exit 0
$(dirname "$0")/kget.sh yadavsaurabh5517/indian-railways-dataset "trains/$n.csv" "$o" || exit 0
python3 -I $(dirname "$0")/rail_filter.py "$o/$n.csv" "$W/f/$n.csv"; rm -rf "$o"
