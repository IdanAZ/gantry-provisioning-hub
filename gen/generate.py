#!/usr/bin/env python3
"""Deterministic synthetic dataset for Gantry (Provisioning Hub demo). All data is fake."""
import random, csv, json, hashlib, os
from datetime import datetime, timedelta
R = random.Random(20261212)
OUT = os.path.join(os.path.dirname(__file__), '..', 'site', 'data')
os.makedirs(OUT, exist_ok=True)
NOW = datetime(2026, 12, 11, 12, 0, 0)
def ts(d): return d.strftime('%Y-%m-%d %H:%M:%S') if d else ''

FIRST = "Maya Noam Daniel Ruth Adam Lior Tamar Omer Shira Yonatan Noa Eitan Talia Ariel Gal Rotem Itai Dana Amit Hila Yael Ido Michal Ron Keren Asaf Inbar Nir Sivan Elad Lea Oren Maor Hadar Ella Ben Avi Liat Tom Nadav Chen Roni Sapir Uri Dor Neta Alon Yarden Shai Ofir Mor Reut Tal Gil Bar Lihi Amir Yuval Ayelet Erez Dafna Sarah James Priya Lucas Sofia Mateo Hana Kenji Elena Marco Chloe Omar Leila Jonah Ingrid Rafael Zoe Felix Nadia Victor Iris Samuel Aisha Hugo Clara Diego Mila Theo Rosa".split()
LAST = "Levin Ortiz Navon Barak Peretz Halevi Shapira Mizrahi Golan Kaplan Friedman Dahan Biton Amar Segal Rosen Weiss Carmel Tal Oren Avital Ziv Harel Bendavid Stern Katz Nachum Raviv Sharon Adler Hoffman Brenner Okafor Lindqvist Moreau Tanaka Rossi Novak Silva Haddad Kowalski Fischer Duarte Ibarra Nakamura Petrov Vance Calder Whitlock Marsh Ellery Quinn Hale Rowe Asher Monroe Pryce".split()
DEPTS = {
 'Claims': ['Claims Analyst','Senior Claims Adjuster','Claims Team Lead','Fraud Investigator'],
 'Underwriting': ['Underwriter','Senior Underwriter','Underwriting Manager'],
 'Finance': ['Accounts Payable Specialist','Financial Controller','FP&A Analyst','Treasury Analyst'],
 'Actuarial': ['Actuarial Analyst','Pricing Actuary'],
 'Customer Service': ['Customer Service Agent','Service Team Lead'],
 'Engineering': ['Software Engineer','Senior Software Engineer','Data Engineer','Platform Engineer','Engineering Manager'],
 'IT Operations': ['Service Desk Analyst','Systems Administrator','Identity Engineer'],
 'People': ['HR Business Partner','Payroll Specialist','Recruiter'],
 'Legal & Compliance': ['Compliance Officer','Legal Counsel'],
 'Sales': ['Account Executive','Broker Relations Manager'],
}
DWEIGHT = {'Claims':16,'Underwriting':10,'Finance':9,'Actuarial':5,'Customer Service':18,'Engineering':14,'IT Operations':7,'People':5,'Legal & Compliance':4,'Sales':12}
LOCS = ['Tel Aviv HQ','Haifa','Be\'er Sheva','Remote']
SYSTEMS = [
 # id, name, category, protocol, mode, owner, rate_limit, sla_min
 ('DIR','Corporate Directory','Directory (AD/Entra-like)','LDAP + SCIM 2.0','auto','IT Operations',600,5),
 ('MAIL','Mail & Calendar','SaaS','SCIM 2.0','auto','IT Operations',300,10),
 ('VPN','Remote Access','Network','Directory group','auto','IT Operations',600,10),
 ('CLM','ClaimsCore','Line-of-business app','REST API','auto','Claims',120,15),
 ('CRM','Quill CRM','SaaS','SCIM 2.0','auto','Sales',200,15),
 ('ERP','Ledgerline ERP','Finance app','REST API','auto','Finance',100,15),
 ('DWH','Analytics Warehouse','Database','JDBC (SQL GRANT)','auto','Engineering',300,10),
 ('GIT','Code Forge','SaaS','SCIM 2.0','auto','Engineering',200,10),
 ('PAS','Policy Admin (mainframe)','Legacy system','Ticket to ServiceDesk','manual','Underwriting',0,1440),
 ('BDG','Building Access','Physical security','Ticket to ServiceDesk','manual','Facilities',0,1440),
]
ENTS = [
 # id, system, name, sensitive, approver role
 ('DIR-STAFF','DIR','All Staff group',0,''),('DIR-CONTR','DIR','Contractors group',0,''),('DIR-ADMIN','DIR','Domain Admins',1,'CISO'),
 ('DIR-SRVDSK','DIR','Helpdesk Operators',0,''),
 ('MAIL-STD','MAIL','Standard mailbox',0,''),('MAIL-SHCLM','MAIL','claims@ shared mailbox',0,''),('MAIL-SHFIN','MAIL','ap@ shared mailbox',0,''),
 ('VPN-STD','VPN','Remote access (standard)',0,''),('VPN-PRIV','VPN','Remote access (privileged network)',1,'CISO'),
 ('CLM-VIEW','CLM','Claims viewer',0,''),('CLM-ADJ','CLM','Claims adjuster',0,''),('CLM-PAY50','CLM','Payout approval > $50k',1,'Head of Claims'),('CLM-FRAUD','CLM','Fraud case access',1,'Head of Claims'),
 ('CRM-USER','CRM','CRM user',0,''),('CRM-EXPORT','CRM','Contact export',1,'Data Protection Officer'),('CRM-SVC','CRM','Service console',0,''),
 ('ERP-VIEW','ERP','Finance read-only',0,''),('ERP-AP','ERP','AP invoice entry',0,''),('ERP-PAY','ERP','Payment release',1,'Financial Controller'),('ERP-GL','ERP','GL journal posting',1,'Financial Controller'),('ERP-PAYROLL','ERP','Payroll run',1,'Head of People'),
 ('DWH-READ','DWH','analyst_read role',0,''),('DWH-PII','DWH','pii_reader role',1,'Data Protection Officer'),('DWH-ENG','DWH','etl_writer role',0,''),('DWH-ADMIN','DWH','dwh_admin role',1,'CISO'),
 ('GIT-MEMBER','GIT','Org member',0,''),('GIT-PROD','GIT','Production deploy',1,'Engineering Manager'),
 ('PAS-INQ','PAS','Policy inquiry',0,''),('PAS-UW','PAS','Underwriting maintenance',1,'Underwriting Manager'),
 ('BDG-HQ','BDG','HQ floors badge',0,''),('BDG-DC','BDG','Data centre badge',1,'CISO'),
]
ENT = {e[0]: e for e in ENTS}
# birthright rules: (rule_id, dept or *, title contains or *, ent, note)
RULES = [
 ('BR-01','*','*','DIR-STAFF','Everyone'),('BR-02','*','*','MAIL-STD','Everyone'),('BR-03','*','*','VPN-STD','Everyone except contractors'),('BR-04','*','*','BDG-HQ','Office-based staff'),
 ('BR-10','Claims','*','CLM-ADJ','Claims staff'),('BR-11','Claims','*','MAIL-SHCLM','Claims staff'),('BR-12','Claims','Fraud','CLM-FRAUD','Fraud investigators (needs approval)'),('BR-13','Claims','Lead','CLM-PAY50','Team leads (needs approval)'),
 ('BR-20','Underwriting','*','PAS-INQ','Underwriters'),('BR-21','Underwriting','*','CLM-VIEW','Underwriters'),('BR-22','Underwriting','Manager','PAS-UW','Managers (needs approval)'),
 ('BR-30','Finance','*','ERP-VIEW','Finance staff'),('BR-31','Finance','Payable','ERP-AP','AP team'),('BR-32','Finance','Payable','MAIL-SHFIN','AP team'),('BR-33','Finance','Controller','ERP-GL','Controllers (needs approval)'),('BR-34','Finance','Treasury','ERP-PAY','Treasury (needs approval)'),
 ('BR-40','Actuarial','*','DWH-READ','Actuaries'),('BR-41','Actuarial','*','CLM-VIEW','Actuaries'),
 ('BR-50','Customer Service','*','CRM-USER','Service staff'),('BR-51','Customer Service','*','CRM-SVC','Service staff'),('BR-52','Customer Service','*','CLM-VIEW','Service staff'),
 ('BR-60','Engineering','*','GIT-MEMBER','Engineers'),('BR-61','Engineering','Data Engineer','DWH-ENG','Data engineers'),('BR-62','Engineering','*','DWH-READ','Engineers'),('BR-63','Engineering','Platform','GIT-PROD','Platform engineers (needs approval)'),
 ('BR-70','IT Operations','*','DIR-SRVDSK','IT Operations'),('BR-71','IT Operations','Identity','DWH-READ','Identity engineers'),
 ('BR-80','People','*','ERP-VIEW','People team'),('BR-81','People','Payroll','ERP-PAYROLL','Payroll (needs approval)'),
 ('BR-90','Legal & Compliance','*','DWH-READ','Compliance'),('BR-91','Legal & Compliance','*','CLM-VIEW','Compliance'),
 ('BR-95','Sales','*','CRM-USER','Sales'),
]
def birthright(dept, title, etype):
    out = []
    for rid, d, t, e, _ in RULES:
        if d != '*' and d != dept: continue
        if t != '*' and t not in title: continue
        if e == 'VPN-STD' and etype == 'Contractor': continue
        out.append((rid, e))
    if etype == 'Contractor': out.append(('BR-05', 'DIR-CONTR'))
    return out

def username(f, l, used):
    base = (f[0] + l).lower().replace("'", '')
    u = base; i = 2
    while u in used: u = f'{base}{i}'; i += 1
    used.add(u); return u

# ---------- workers (HR source of truth) ----------
workers = []; used = set(); names = set()
depts = list(DWEIGHT)
N = 640
for i in range(N):
    while True:
        f, l = R.choice(FIRST), R.choice(LAST)
        if (f, l) not in names: names.add((f, l)); break
    d = R.choices(depts, [DWEIGHT[x] for x in depts])[0]
    t = R.choice(DEPTS[d])
    et = 'Contractor' if R.random() < 0.08 else 'Employee'
    hire = NOW - timedelta(days=R.randint(40, 3400), hours=R.randint(0, 9))
    workers.append(dict(worker_id=f'W{10001+i}', first_name=f, last_name=l, email=f'{username(f,l,used)}@kestrel-mutual.example', dept=d, title=t,
        location=R.choices(LOCS, [50, 18, 12, 20])[0], manager_id='', employment_type=et, status='active', hire_date=hire.date().isoformat(), term_date=''))
for w in workers: w['username'] = w['email'].split('@')[0]
# fixed people used by the guided scenarios
for wid, f, l, d, t, loc, hire in (('W19001', 'Daniel', 'Ortiz', 'Claims', 'Claims Analyst', 'Tel Aviv HQ', '2023-03-12'), ('W19002', 'Ruth', 'Navon', 'Underwriting', 'Senior Underwriter', 'Haifa', '2019-09-01')):
    workers.append(dict(worker_id=wid, first_name=f, last_name=l, email=f'{f[0].lower()}{l.lower()}@kestrel-mutual.example', username=f'{f[0].lower()}{l.lower()}', dept=d, title=t, location=loc, manager_id='', employment_type='Employee', status='active', hire_date=hire, term_date=''))
    used.add(f'{f[0].lower()}{l.lower()}'); names.add((f, l))
names.add(('Maya', 'Levin'))
bydept = {}
for w in workers: bydept.setdefault(w['dept'], []).append(w)
for d, ws in bydept.items():
    mgrs = [w for w in ws if any(k in w['title'] for k in ('Lead', 'Manager', 'Controller', 'Senior'))] or ws[:2]
    for w in ws:
        m = R.choice(mgrs)
        w['manager_id'] = m['worker_id'] if m is not w else ''
        if w['worker_id'].startswith('W19'): w['manager_id'] = next(x for x in mgrs if x is not w)['worker_id']

# ---------- accounts ----------
accounts = []; aents = []; acc_ix = {}
def acc_id(n): return f'A{100000+n}'
def add_account(w, sysid, created, status='enabled', worker_id=None, uname=None):
    a = dict(account_id=acc_id(len(accounts)), system_id=sysid, worker_id=w['worker_id'] if w else (worker_id or ''), username=(w['username'] if w else uname),
             status=status, created_at=ts(created), disabled_at='', last_login='', owner_type='human')
    accounts.append(a); acc_ix[(a['worker_id'], sysid)] = a; return a
def grant(a, ent, via, at):
    aents.append(dict(account_id=a['account_id'], ent_id=ent, granted_via=via, granted_at=ts(at)))

for w in workers:
    hire = datetime.fromisoformat(w['hire_date']) + timedelta(hours=8)
    for rid, e in birthright(w['dept'], w['title'], w['employment_type']):
        if ENT[e][3] and R.random() < 0.25 and not w['worker_id'].startswith('W19'): continue  # sensitive not always granted
        s = ENT[e][1]
        a = acc_ix.get((w['worker_id'], s)) or add_account(w, s, hire + timedelta(minutes=R.randint(2, 40)))
        grant(a, e, rid, hire + timedelta(minutes=R.randint(2, 60)))
for a in accounts:
    a['last_login'] = ts(NOW - timedelta(days=R.choice([0,0,0,1,1,2,3,5,8,13]), hours=R.randint(0, 20)))

# ---------- systems/ents/rules csv rows ----------
systems = [dict(system_id=s[0], name=s[1], category=s[2], protocol=s[3], mode=s[4], owner_team=s[5], rate_limit_per_min=s[6], sla_minutes=s[7]) for s in SYSTEMS]
ents = [dict(ent_id=e[0], system_id=e[1], name=e[2], sensitive=bool(e[3]), approver_role=e[4]) for e in ENTS]
rules = [dict(rule_id=r[0], dept=r[1], title_contains=r[2], ent_id=r[3], description=r[4]) for r in RULES] + [dict(rule_id='BR-05', dept='*', title_contains='*', ent_id='DIR-CONTR', description='Contractors only')]

# ---------- HR events + provisioning ops (last 30 days) ----------
events = []; ops = []; approvals = []; audit = []
ERRS = {'CLM': [('HTTP_429', 'Rate limited by ClaimsCore API (120 req/min). Backing off.'), ('HTTP_503', 'ClaimsCore unavailable (maintenance window).')],
        'ERP': [('HTTP_409', 'Ledgerline: user already exists with a different employee number.'), ('HTTP_500', 'Ledgerline internal error.')],
        'CRM': [('SCIM_400', 'Quill CRM rejected attribute "costCenter": unknown value.')],
        'DWH': [('SQL_42501', 'permission denied to GRANT role (connector service account lacks ADMIN OPTION).')],
        'GIT': [('SCIM_429', 'Code Forge SCIM throttled.')],
        'DIR': [('LDAP_53', 'Directory unwilling to perform: password policy.')],
        'MAIL': [('SCIM_503', 'Mail service busy.')], 'VPN': [('LDAP_32', 'Group not found (replication lag).')]}
evn = 0; opn = 0; apn = 0
def new_event(kind, w, at, **kw):
    global evn
    evn += 1
    e = dict(event_id=f'HR-{26000+evn}', worker_id=w['worker_id'], event_type=kind, source='PeopleHub HR feed', received_at=ts(at), effective_date=kw.get('eff', at.date().isoformat()),
             old_dept=kw.get('old_dept', ''), new_dept=kw.get('new_dept', ''), old_title=kw.get('old_title', ''), new_title=kw.get('new_title', ''), status='completed', completed_at='')
    events.append(e); return e
def new_op(e, sysid, action, ent, at, w):
    global opn
    opn += 1
    o = dict(op_id=f'OP-{70000+opn}', event_id=e['event_id'], worker_id=w['worker_id'], system_id=sysid, action=action, ent_id=ent or '', status='succeeded', attempts=1,
             queued_at=ts(at), started_at='', finished_at='', error_code='', error_message='', ticket_id='')
    ops.append(o); return o

def run_ops(e, w, plan, t0, open_tail=False):
    """plan: list of (sys, action, ent). returns completion time of last auto op."""
    last = t0; pending = False
    for sysid, action, ent in plan:
        sysmeta = next(s for s in SYSTEMS if s[0] == sysid)
        o = new_op(e, sysid, action, ent, t0, w)
        if ent and ENT[ent][3] and action in ('grant',):
            global apn
            apn += 1
            ap = dict(approval_id=f'AP-{4000+apn}', event_id=e['event_id'], op_id=o['op_id'], worker_id=w['worker_id'], ent_id=ent, approver_role=ENT[ent][4], requested_at=ts(t0), decided_at='', decision='pending', decided_by='')
            approvals.append(ap)
            if open_tail:
                o['status'] = 'awaiting_approval'; pending = True; continue
            dt = t0 + timedelta(minutes=R.randint(25, 300))
            ap['decided_at'] = ts(dt); ap['decision'] = 'approved' if R.random() < 0.86 else 'rejected'; ap['decided_by'] = ap['approver_role']
            if ap['decision'] == 'rejected':
                o['status'] = 'cancelled'; o['finished_at'] = ts(dt); o['error_message'] = 'Approval rejected'; continue
            start = dt
        else:
            start = t0 + timedelta(seconds=R.randint(3, 50))
        o['started_at'] = ts(start)
        if sysmeta[4] == 'manual':
            o['action'] = 'ticket'; o['ticket_id'] = f'SD-{88000+opn}'
            fin = start + timedelta(hours=R.randint(3, 52))
            if open_tail and R.random() < 0.6: o['status'] = 'waiting_on_ticket'; pending = True; continue
            o['finished_at'] = ts(fin); continue
        dur = timedelta(seconds=R.choice([1, 1, 1, 2, 2, 2, 3, 4, 6]) + (2 if sysid in ('CLM', 'ERP') else 0))
        errs = ERRS.get(sysid, [])
        p_err = {'CLM': .2, 'ERP': .09, 'CRM': .05, 'DWH': .05}.get(sysid, .02)
        if errs and R.random() < p_err:
            code, msg = R.choice(errs)
            o['error_code'] = code; o['error_message'] = msg
            transient = code in ('HTTP_429', 'HTTP_503', 'SCIM_429', 'SCIM_503', 'LDAP_32', 'HTTP_500')
            if transient and R.random() < 0.85:
                o['attempts'] = R.randint(2, 4); dur += timedelta(seconds=30 * (2 ** o['attempts']))
            else:
                o['attempts'] = 5 if transient else 1
                o['status'] = 'dead_letter' if open_tail or R.random() < 0.3 else 'succeeded'
                if o['status'] == 'succeeded':
                    o['attempts'] += 1; dur += timedelta(hours=R.randint(1, 6))  # fixed by operator replay
                else:
                    o['finished_at'] = ts(start + dur); pending = True; continue
        fin = start + dur
        o['finished_at'] = ts(fin)
        last = max(last, fin)
    return last, pending

def joiner_plan(w):
    plan = []; seen = set()
    for rid, e in birthright(w['dept'], w['title'], w['employment_type']):
        s = ENT[e][1]
        if s not in seen and ENT[e][1] not in ('PAS', 'BDG'): plan.append((s, 'create', None)); seen.add(s)
        plan.append((s, 'grant', e))
    return plan

recent_joiners = []
def mk_joiner(at, open_tail=False, force=None):
    f, l = R.choice(FIRST), R.choice(LAST)
    while (f, l) in names: f, l = R.choice(FIRST), R.choice(LAST)
    names.add((f, l))
    d = R.choices(depts, [DWEIGHT[x] for x in depts])[0]; t = R.choice(DEPTS[d])
    if force: d, t = force
    w = dict(worker_id=f'W{10001+len(workers)}', first_name=f, last_name=l, email=f'{username(f,l,used)}@kestrel-mutual.example', dept=d, title=t, location=R.choices(LOCS, [50, 18, 12, 20])[0],
             manager_id=R.choice(bydept[d])['worker_id'], employment_type='Contractor' if R.random() < .1 else 'Employee', status='active', hire_date=(at + timedelta(days=R.choice([0, 3, 7, 14]))).date().isoformat(), term_date='')
    w['username'] = w['email'].split('@')[0]; workers.append(w)
    e = new_event('joiner', w, at, eff=w['hire_date'], new_dept=d, new_title=t)
    last, pending = run_ops(e, w, joiner_plan(w), at, open_tail)
    for o in ops:
        if o['event_id'] == e['event_id'] and o['status'] == 'succeeded':
            if o['action'] == 'create': add_account(w, o['system_id'], datetime.fromisoformat(o['finished_at']))
    for o in ops:
        if o['event_id'] == e['event_id'] and o['status'] == 'succeeded' and o['action'] in ('grant', 'ticket') and o['ent_id']:
            a = acc_ix.get((w['worker_id'], o['system_id'])) or add_account(w, o['system_id'], datetime.fromisoformat(o['finished_at']))
            grant(a, o['ent_id'], 'birthright', datetime.fromisoformat(o['finished_at']))
    e['status'] = 'in_progress' if pending else 'completed'; e['completed_at'] = '' if pending else ts(last)
    return e

def mk_mover(at, open_tail=False):
    w = R.choice([x for x in workers if x['status'] == 'active' and x['worker_id'] < 'W10600'])
    nd = R.choice([d for d in depts if d != w['dept']]); nt = R.choice(DEPTS[nd])
    old = set(e for _, e in birthright(w['dept'], w['title'], w['employment_type'])); new = set(e for _, e in birthright(nd, nt, w['employment_type']))
    e = new_event('mover', w, at, old_dept=w['dept'], new_dept=nd, old_title=w['title'], new_title=nt)
    plan = [('DIR', 'update', None)]
    for ent in sorted(new - old):
        s = ENT[ent][1]
        if (w['worker_id'], s) not in acc_ix and s not in ('PAS', 'BDG'): plan.append((s, 'create', None))
        plan.append((s, 'grant', ent))
    for ent in sorted(old - new): plan.append((ENT[ent][1], 'revoke', ent))
    last, pending = run_ops(e, w, plan, at, open_tail)
    w['dept'], w['title'] = nd, nt
    for o in ops:
        if o['event_id'] != e['event_id'] or o['status'] != 'succeeded': continue
        if o['action'] in ('grant', 'create', 'ticket') and o['ent_id'] and o['action'] != 'revoke':
            a = acc_ix.get((w['worker_id'], o['system_id'])) or add_account(w, o['system_id'], datetime.fromisoformat(o['finished_at']))
            grant(a, o['ent_id'], 'birthright', datetime.fromisoformat(o['finished_at']))
        if o['action'] == 'revoke':
            a = acc_ix.get((w['worker_id'], o['system_id']))
            if a: aents[:] = [x for x in aents if not (x['account_id'] == a['account_id'] and x['ent_id'] == o['ent_id'])]
    e['status'] = 'in_progress' if pending else 'completed'; e['completed_at'] = '' if pending else ts(last)
    return e

def mk_leaver(at, open_tail=False):
    w = R.choice([x for x in workers if x['status'] == 'active' and x['worker_id'] < 'W10600'])
    e = new_event('leaver', w, at)
    plan = [(s, 'disable', None) for s in [a['system_id'] for a in accounts if a['worker_id'] == w['worker_id'] and a['status'] == 'enabled']]
    plan += [('PAS', 'revoke', 'PAS-INQ')] if any(x['ent_id'].startswith('PAS') for x in aents if acc_ix.get((w['worker_id'], 'PAS')) and x['account_id'] == acc_ix[(w['worker_id'], 'PAS')]['account_id']) else []
    last, pending = run_ops(e, w, plan, at, open_tail)
    w['status'] = 'terminated'; w['term_date'] = at.date().isoformat()
    for o in ops:
        if o['event_id'] == e['event_id'] and o['status'] == 'succeeded' and o['action'] == 'disable':
            a = acc_ix.get((w['worker_id'], o['system_id']))
            if a: a['status'] = 'disabled'; a['disabled_at'] = o['finished_at']
    e['status'] = 'in_progress' if pending else 'completed'; e['completed_at'] = '' if pending else ts(last)
    return e

def mk_attr(at):
    w = R.choice([x for x in workers if x['status'] == 'active' and not x['worker_id'].startswith('W19')])
    e = new_event('attribute_change', w, at, old_title=w['title'], new_title=w['title'])
    plan = [(s, 'update', None) for s in sorted({a['system_id'] for a in accounts if a['worker_id'] == w['worker_id'] and a['status'] == 'enabled'} & {'DIR', 'MAIL', 'CRM', 'CLM'})]
    last, pending = run_ops(e, w, plan, at)
    e['completed_at'] = ts(last); return e

# timeline
for day in range(30, 0, -1):
    base = (NOW - timedelta(days=day)).replace(hour=0, minute=0, second=0)
    wd = base.weekday()  # Mon=0..Sun=6; Israeli work week Sun-Thu
    if wd in (4, 5):
        if R.random() < .5: mk_attr(base + timedelta(hours=R.randint(8, 15), minutes=R.randint(0, 59)))
        continue
    for _ in range(R.choice([0, 1, 1, 1, 2])): mk_joiner(base + timedelta(hours=R.randint(7, 16), minutes=R.randint(0, 59)))
    for _ in range(R.choice([0, 1, 1, 2])): mk_mover(base + timedelta(hours=R.randint(7, 16), minutes=R.randint(0, 59)))
    for _ in range(R.choice([0, 1, 1, 1])): mk_leaver(base + timedelta(hours=R.randint(7, 17), minutes=R.randint(0, 59)))
    for _ in range(R.choice([1, 2, 3])): mk_attr(base + timedelta(hours=R.randint(7, 17), minutes=R.randint(0, 59)))
# today: open tail (things still in flight)
today = NOW.replace(hour=0, minute=0, second=0)
for h, fc in ((7, ('Claims', 'Fraud Investigator')), (8, ('Engineering', 'Platform Engineer')), (9, ('Finance', 'Treasury Analyst')), (10, ('Claims', 'Claims Team Lead')), (10, ('People', 'Payroll Specialist')), (11, ('Customer Service', 'Customer Service Agent')), (11, ('Finance', 'Financial Controller'))):
    mk_joiner(today + timedelta(hours=h, minutes=R.randint(0, 50)), open_tail=True, force=fc)
for h in (9, 11): mk_mover(today + timedelta(hours=h, minutes=R.randint(0, 50)), open_tail=True)
mk_leaver(today + timedelta(hours=10, minutes=12), open_tail=True)
# a few ops queued/running right now
cand = [o for o in ops if o['status'] == 'succeeded' and o['queued_at'] >= ts(NOW - timedelta(hours=2)) and o['system_id'] not in ('PAS', 'BDG')][-7:]
for o, st in zip(cand, ['running', 'queued', 'retrying', 'queued', 'running', 'retrying', 'queued']):
    o['status'] = st; o['finished_at'] = ''
    if st == 'queued': o['started_at'] = ''
    if st == 'retrying':
        o['attempts'] = 3; o['error_code'] = 'HTTP_429' if o['system_id'] == 'CLM' else 'SCIM_503'; o['error_message'] = ERRS.get(o['system_id'], ERRS['MAIL'])[0][1] if o['system_id'] in ('CLM',) else 'Target busy (503). Backing off before attempt 4.'
for e in events:
    if any(o['event_id'] == e['event_id'] and o['status'] not in ('succeeded', 'cancelled') for o in ops): e['status'] = 'in_progress'; e['completed_at'] = ''
    elif any(o['event_id'] == e['event_id'] and o['status'] == 'awaiting_approval' for o in ops): e['status'] = 'awaiting_approval'
for e in events:
    st = [o['status'] for o in ops if o['event_id'] == e['event_id']]
    if 'dead_letter' in st: e['status'] = 'needs_attention'
    elif 'awaiting_approval' in st: e['status'] = 'awaiting_approval'
    elif any(s in ('queued', 'running', 'retrying', 'waiting_on_ticket') for s in st): e['status'] = 'in_progress'

# ---------- drift for reconciliation (injected, then detected) ----------
recon = []; rn = 0
ruth_test = add_account(None, 'DWH', datetime(2024, 2, 4, 10, 0), uname='rnavon_test'); ruth_test['last_login'] = ts(datetime(2026, 9, 2, 14, 11))
def finding(kind, sysid, a, w, detail, sev):
    global rn
    rn += 1
    recon.append(dict(finding_id=f'RC-{5000+rn}', system_id=sysid, account_id=a['account_id'] if a else '', worker_id=w['worker_id'] if w else '', kind=kind, detail=detail, severity=sev,
                      detected_at=ts(NOW - timedelta(hours=R.randint(1, 30))), status='open'))
finding('orphan_account', 'DWH', ruth_test, None, 'Account "rnavon_test" has no matching worker in the HR source of truth', 'high')
# orphans: accounts with no HR worker
for i in range(9):
    s = R.choice(['CRM', 'GIT', 'DWH', 'ERP', 'CLM', 'MAIL'])
    u = R.choice(['svc_', 'temp_', 'test.', 'old.', 'x-']) + R.choice(LAST).lower() + str(R.randint(1, 99))
    a = add_account(None, s, NOW - timedelta(days=R.randint(100, 900)), uname=u); a['last_login'] = ts(NOW - timedelta(days=R.randint(20, 400)))
    finding('orphan_account', s, a, None, f'Account "{u}" has no matching worker in the HR source of truth', 'high' if s in ('ERP', 'DWH') else 'medium')
# leaver accounts still enabled (missed by a manual process before go-live)
term = [w for w in workers if w['status'] == 'terminated']
for w in R.sample(term, min(4, len(term))):
    for a in [a for a in accounts if a['worker_id'] == w['worker_id']][:1]:
        if a['system_id'] in ('PAS', 'BDG'): continue
        a['status'] = 'enabled'; a['disabled_at'] = ''
        finding('leaver_enabled', a['system_id'], a, w, f'Worker left on {w["term_date"]} but the account is still enabled', 'critical')
# missing accounts (HR says should exist)
act = [w for w in workers if w['status'] == 'active' and not w['worker_id'].startswith('W19')]
for w in R.sample(act, 5):
    s = 'MAIL' if R.random() < .5 else 'DIR'
    if (w['worker_id'], s) in acc_ix: 
        a = acc_ix[(w['worker_id'], s)]; accounts.remove(a); del acc_ix[(w['worker_id'], s)]
        aents[:] = [x for x in aents if x['account_id'] != a['account_id']]
    finding('missing_account', s, None, w, f'Birthright rule expects a {s} account; none found in target', 'medium')
# extra entitlement (granted outside the engine)
for w in R.sample(act, 9):
    s, ent = R.choice([('ERP', 'ERP-PAY'), ('DWH', 'DWH-PII'), ('DIR', 'DIR-ADMIN'), ('CRM', 'CRM-EXPORT'), ('GIT', 'GIT-PROD')])
    a = acc_ix.get((w['worker_id'], s)) or add_account(w, s, NOW - timedelta(days=R.randint(20, 200)))
    grant(a, ent, 'direct (outside engine)', NOW - timedelta(days=R.randint(3, 120)))
    finding('unexpected_entitlement', s, a, w, f'{ENT[ent][2]} granted directly in {s}, not by a rule or approved request', 'high')
# attribute mismatch
for w in R.sample(act, 8):
    s = R.choice(['DIR', 'CRM', 'CLM'])
    a = acc_ix.get((w['worker_id'], s))
    if not a: continue
    field = R.choice(['department', 'manager', 'title'])
    finding('attribute_mismatch', s, a, w, f'{field} in {s} differs from HR ("{w["dept"] if field=="department" else w["title"] if field=="title" else w["manager_id"]}")', 'low')
# a couple already resolved
for f in recon[2:5]: f['status'] = 'resolved'

# ---------- audit trail with hash chain ----------
items = []
for e in events: items.append((e['received_at'], 'hr-feed', 'event.received', e['event_id'], f"{e['event_type']} for {e['worker_id']}"))
for o in ops:
    items.append((o['queued_at'], 'engine', 'op.queued', o['op_id'], f"{o['action']} {o['ent_id'] or ''} on {o['system_id']}".replace('  ', ' ')))
    if o['finished_at']:
        a = {'succeeded': 'op.succeeded', 'dead_letter': 'op.dead_lettered', 'cancelled': 'op.cancelled'}.get(o['status'], 'op.updated')
        items.append((o['finished_at'], 'connector:' + o['system_id'], a, o['op_id'], f"attempts={o['attempts']}" + (f" ticket={o['ticket_id']}" if o['ticket_id'] else '') + (f" error={o['error_code']}" if o['error_code'] else '')))
for ap in approvals:
    if ap['decided_at']: items.append((ap['decided_at'], ap['decided_by'], 'approval.' + ap['decision'], ap['approval_id'], f"{ap['ent_id']} for {ap['worker_id']}"))
for f in recon: items.append((f['detected_at'], 'reconciler', 'recon.finding', f['finding_id'], f"{f['kind']} on {f['system_id']}"))
items.sort()
prev = '0' * 64
for i, (t, actor, action, obj, det) in enumerate(items):
    s = f'{i+1}|{t}|{actor}|{action}|{obj}|{det}|{prev}'
    h = hashlib.sha256(s.encode()).hexdigest()
    audit.append(dict(seq=i + 1, ts=t, actor=actor, action=action, object_id=obj, detail=det, prev_hash=prev, hash=h)); prev = h

# ---------- write ----------
def wcsv(name, rows, cols):
    with open(os.path.join(OUT, name), 'w', newline='') as fh:
        wr = csv.DictWriter(fh, fieldnames=cols); wr.writeheader(); [wr.writerow({c: r.get(c, '') for c in cols}) for r in rows]
WC = ['worker_id','first_name','last_name','email','username','dept','title','location','manager_id','employment_type','status','hire_date','term_date']
T = {
 'workers': (workers, WC), 'hr_events': (events, list(events[0])), 'systems': (systems, list(systems[0])), 'entitlements': (ents, list(ents[0])),
 'birthright_rules': (rules, list(rules[0])), 'accounts': (accounts, list(accounts[0])), 'account_entitlements': (aents, list(aents[0])),
 'provisioning_ops': (ops, list(ops[0])), 'approvals': (approvals, list(approvals[0])), 'recon_findings': (recon, list(recon[0])), 'audit_log': (audit, list(audit[0])),
}
bundle = {'now': ts(NOW), 'org': 'Kestrel Mutual Insurance'}
for k, (rows, cols) in T.items():
    wcsv(k + '.csv', rows, cols)
    bundle[k] = {'c': cols, 'r': [[r.get(c, '') for c in cols] for r in rows]}
with open(os.path.join(OUT, 'bundle.json'), 'w') as fh: json.dump(bundle, fh, separators=(',', ':'))
for k, (rows, _) in T.items(): print(f'{k:22s} {len(rows)}')
from collections import Counter
print(Counter(o['status'] for o in ops)); print(Counter(e['status'] for e in events)); print(Counter(e['event_type'] for e in events)); print(Counter(f['kind'] for f in recon))
