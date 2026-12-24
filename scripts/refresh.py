from history import document,table,save,read,CONFIG,previous
import calendar,datetime,re,sys
def count(v):
    if v in ('--','—','-','..','…',''):return None
    if not re.fullmatch(r'(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)',v):raise ValueError('Unrecognised value '+v)
    return int(v.replace(',',''))
def volumes(raw):
    allrows=[table(t) for t in document(raw).select('table')]
    [rows]=[r for r in allrows if r and r[0]==['Year','Month','Intake','Finalizations','Pending']]
    data={}
    year=None
    for row in rows[1:]:
        if len(row)==5:year=int(row.pop(0))
        if not year or len(row)!=4:raise ValueError('Missing date or field')
        m=list(calendar.month_name).index(row[0])
        key=f'{year}-{m:02}'
        if key in data or m==0:raise ValueError('Invalid date')
        data[key]=list(map(count,row[1:]))
    dates=sorted(int(k[:4])*12+int(k[-2:]) for k in data)
    if len(data)<12 or dates[-1]-dates[0]!=len(data)-1 or None in data[max(data)]:raise ValueError('Incomplete monthly report')
    return data
def outcomes(raw,year,url):
    rows=table(document(raw).select_one('table'))
    if rows[0][1:3]!=['Referred','Finalized'] or rows[1][:3]!=['Accepted','Rejected','Abandoned'] or 'Withdrawn' not in rows[1][3] or rows[1][-1]!='Total':raise ValueError('Changed outcome columns')
    end=datetime.date.fromisoformat(re.search(r'\d{4}/\d\d/\d\d',rows[0][-1])[0].replace('/','-'))
    if end.year!=year:raise ValueError('Mismatched year')
    result={}
    for row in rows[2:]:
        # Two defects in historical HTML. Never shift a value to guess a missing column.
        if year==2013 and row[0]=='Mozambique' and row[3]=='v':row[3]='--'
        if year==2020 and row[0]=='Morocco' and len(row)==7:row=['Morocco']+['--']*7
        if len(row)!=8 or not row[0] or row[0] in result:raise ValueError('Invalid outcome row '+str(row))
        result[row[0]]=list(map(count,row[1:]))
    total=result['Total']
    if len(result)<100 or sum(total[1:5])!=total[5]:raise ValueError('Check totals')
    return dict(end=end.isoformat(),rows=result,url=url)
def run():
    old=previous()
    incoming=volumes(read(CONFIG['volumes']))
    if old and max(incoming)<max(old['months']):raise ValueError('Older monthly edition')
    months={**old.get('months',{}),**incoming}
    years=old.get('years',{})
    latest=int(max(months)[:4])
    # The new annual page normally first appears after the first quarter.
    for year in range(CONFIG['start'],latest+1):
        key=str(year)
        if key in years and year<latest-1 and '--all' not in sys.argv: continue
        if year==latest and int(max(months)[-2:])<4 and key not in years:continue
        url=CONFIG['annual'].format(year=year)
        new=outcomes(read(url),year,url)
        if key in years and new['end']<years[key]['end']:raise ValueError('Earlier outcome edition')
        years[key]=new
    save(dict(months=months,years=years,source=CONFIG['volumes']),len(months),max(months))
if __name__=='__main__':run()
