"""Match the curated film list to IMDb title ids (title or any alternate title, year +-1, most votes wins).
usage: match_movies.py <imdb dir with basics_subset/akas_subset parquet> movies_catalogue.txt out.csv"""
import pandas as pd, re, unicodedata, sys
M, CAT, OUT = sys.argv[1:4]
def norm(s): 
    s=unicodedata.normalize('NFKD',str(s)).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]','',s)
cat=pd.read_csv(CAT,sep='|',header=None,names=['title','year','language','genres','director'])
b=pd.read_parquet(f'{M}/basics_subset.parquet'); b['startYear']=pd.to_numeric(b.startYear,errors='coerce')
a=pd.read_parquet(f'{M}/akas_subset.parquet')
keys=pd.concat([b[['tconst','primaryTitle']].rename(columns={'primaryTitle':'t'}),b[['tconst','originalTitle']].rename(columns={'originalTitle':'t'}),a[['titleId','title']].rename(columns={'titleId':'tconst','title':'t'})])
keys['k']=keys.t.map(norm); keys=keys[['tconst','k']].drop_duplicates().merge(b[['tconst','startYear','numVotes']],on='tconst')
res=[]
for i,r in cat.iterrows():
    c=keys[(keys.k==norm(r.title))&((keys.startYear-r.year).abs()<=1)].sort_values('numVotes',ascending=False)
    res.append(c.tconst.iloc[0] if len(c) else None)
cat['tconst']=res
print(cat.tconst.isna().sum(),'unmatched'); print(cat[cat.tconst.isna()][['title','year','language']].to_string())
cat.to_csv(OUT,index=False)
