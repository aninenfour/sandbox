# Builds the merch review Word file (26 items, Chinese first, 1688 price ranges). Run: python3 social/merch-snow/review-docx.py
import os; os.makedirs("/tmp/merch-review-th", exist_ok=True)
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.section import WD_ORIENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from PIL import Image
M='/home/user/sandbox/social/merch-snow/'
G1, G2 = M+'gen/', M+'gen-jdm/'
TIER={'free':'随单送 Free with order','sell':'卖 Sell','give':'送 Give','nfs':'非卖品 Riders only','need':'必备 Essential'}
S={'st':'https://www.1688.com/market/-CDB8C3F7CCF9D6BDB6A8D6C6.html','gog':'https://www.1688.com/market/-BBACD1A9D1DBBEB5.html',
'bea':'https://tw.1688.com/item/-B6A9D7F6C3ABCFDFC3B1.html','cap':'https://www.1688.com/market/-B4CCD0E5B0F4C7F2C3B1.html',
'gai':'https://s.1688.com/kq/-CEA7B2B1C4D0CABF.html','fla':'https://www.1688.com/market/-B2BBD0E2B8D6BEC6BAF8CCD7D7B0.html',
'sq':'https://www.1688.com/market/-707663CDE6BEDFB6A8D6C6.html','sock':'https://www.1688.com/chanpin/-CDE0D7D3C9CC.html',
'pin':'https://www.1688.com/market/-BBD5D5C2D0D8D5EBB6A8D6C6.html','ph':'https://s.1688.com/kq/-CAD6BBFABFC7B6A8D6C6CDBCB0B8.html',
'lan':'https://s.1688.com/kq/-B6A8D7F6B9D2C9FEBFDB.html','bag':'https://www.1688.com/market/-BBACD1A9B0E5.html',
'tee':'https://www.1688.com/market/-B9E3B8E6C9C0B6A8D6C66C6F676F.html','puf':'https://s.1688.com/kq/-D3F0C8DEB7FEB6A8D7F6.html?beginPage=7',
'tote':'https://www.1688.com/market/-B7ABB2BCB0FCB6A8D6C6.html','glo':'https://www.1688.com/market/-BBACD1A9D3C3C6B7.html',
'war':'https://wiki.1688.com/zh/heating-pads/WKfm97q8i2tyww'}
D1=[('40.jpg','雪板贴纸套装','Board sticker kit (about 6 die-cut)','free','2 至 5 / 套','st'),
('01.jpg','雪镜','Goggles, jacquard strap','sell','40 至 90','gog'),
('22.jpg','毛线帽','Patch beanies','give','5 至 15','bea'),
('25.jpg','水洗棒球帽','Washed caps, embroidered','sell','10 至 20','cap'),
('04.jpg','渐变点脖套','Fade-dot gaiter','give','5 至 15','gai'),
('46.jpg','随身酒壶','Hip flask, 8 oz','sell','10 至 20','fla'),
('07.jpg','小绿点解压球','Squish 101','give','3 至 8，另需开模费','sq'),
('13.jpg','小绿点贴纸','Squish stickers','free','0.1 至 0.6 / 张','st'),
('06.jpg','止滑垫','Stomp pad','sell','8 至 20',None),
('09.jpg','雪卡套','Lift-pass clip','give','3 至 8',None),
('23.jpg','骑手头盔','Riders Only helmet','nfs','80 至 200',None),
('02.jpg','墨镜','Shades','sell','8 至 30',None),
('42.jpg','滑雪袜','Snow socks','sell','5 至 10（200双起订）','sock'),
('27.jpg','徽章','Enamel pins','give','1.5 至 3','pin'),
('48.jpg','手机壳','Phone case','sell','6 至 12','ph'),
('43.jpg','暖宝宝','Stick-on hand warmers','give','0.5 至 1.5',None),
('44.jpg','挂绳','Lanyard','give','1 至 2','lan'),
('47.jpg','雪板包','Board bag','sell','28 至 75','bag')]
D2=[('89.jpg','领口标T恤','Heavy tee, back-collar mark','sell','19 至 36','tee'),
('83.jpg','羽绒服','Puffer, green lining','sell','90 至 300','puf'),
('82.jpg','袖点卫衣','Sleeve-dot hoodie','sell','45 至 80',None),
('84.jpg','面罩','Balaclava','give','8 至 20',None),
('85.jpg','帆布托特包','Canvas tote','give','5 至 12','tote'),
('86.jpg','绿点手套','Grip-dot mittens','need','26 至 35','glo'),
('87.jpg','捏捏暖手宝','Squish hand warmer','need','10 至 27，另需开模费','war'),
('88.jpg','雪镜袋','Goggle bag, Dot check print','need','2 至 6',None)]
INK=RGBColor(0x0B,0x0E,0x11); GREY=RGBColor(0x7A,0x80,0x87); GREEN=RGBColor(0x5E,0xA0,0x3C)
def thumb(src,dst):
    im=Image.open(src).convert('RGB'); w,h=im.size; s=min(w,h)
    im.crop(((w-s)//2,(h-s)//2,(w-s)//2+s,(h-s)//2+s)).resize((420,420)).save(dst,quality=85)
def run(p,t,size=10,bold=False,color=INK):
    r=p.add_run(t); r.bold=bold; r.italic=False; r.font.size=Pt(size); r.font.color.rgb=color
    r.font.name='Arial'; r._element.rPr.rFonts.set(qn('w:eastAsia'),'Microsoft YaHei'); return r
def link(p,text,url,size=9):
    rid=p.part.relate_to(url,'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink',is_external=True)
    h=OxmlElement('w:hyperlink'); h.set(qn('r:id'),rid)
    r=OxmlElement('w:r'); pr=OxmlElement('w:rPr')
    for tag,val in (('w:color','2B7A3D'),('w:sz',str(size*2))):
        e=OxmlElement(tag); e.set(qn('w:val'),val); pr.append(e)
    u=OxmlElement('w:u'); u.set(qn('w:val'),'single'); pr.append(u)
    r.append(pr); t=OxmlElement('w:t'); t.text=text; r.append(t); h.append(r); p._p.append(h)
def shade(cell,hexc):
    tcPr=cell._tc.get_or_add_tcPr(); s=OxmlElement('w:shd'); s.set(qn('w:val'),'clear'); s.set(qn('w:fill'),hexc); tcPr.append(s)
doc=Document()
st=doc.styles['Normal']; st.font.name='Arial'; st.element.rPr.rFonts.set(qn('w:eastAsia'),'Microsoft YaHei'); st.font.size=Pt(10)
sec=doc.sections[0]; sec.orientation=WD_ORIENT.LANDSCAPE; sec.page_width,sec.page_height=Cm(29.7),Cm(21)
for a in ('left_margin','right_margin'): setattr(sec,a,Cm(1.6))
sec.top_margin=sec.bottom_margin=Cm(1.4)
p=doc.add_paragraph(); run(p,'Hotcoin Snow 周边审批清单',22,True); p.add_run().add_break(); run(p,'Merch review list · 2026年12月17日 · 共26件',11,color=GREY)
p=doc.add_paragraph(); run(p,'参考单价为1688公开报价区间（小批量定制，人民币/件），最终价格以工厂报价为准。标注“估算”的未找到公开报价。',10)
p.add_run().add_break(); run(p,'Rough per-unit RMB ranges from public 1688 listings; final prices to be quoted by factories.',9,color=GREY)
W=[Cm(1.3),Cm(3.6),Cm(6.2),Cm(3.2),Cm(4.0),Cm(1.9),Cm(6.3)]
H=[('编号','#'),('图片','Image'),('单品','Item'),('类别','Tier'),('参考单价 ¥','Approx ¥ / unit'),('依据','Basis'),('审批','Decision')]
def table(title,en,items,start,gdir):
    p=doc.add_paragraph(); p.paragraph_format.space_before=Pt(14); run(p,title,16,True); run(p,'   '+en,11,color=GREY)
    t=doc.add_table(rows=1,cols=7); t.style='Table Grid'; t.alignment=WD_TABLE_ALIGNMENT.CENTER; t.autofit=False
    lay=OxmlElement('w:tblLayout'); lay.set(qn('w:type'),'fixed'); t._tbl.tblPr.append(lay)
    for i,col in enumerate(t.columns): col.width=W[i]
    for i,(zh,e) in enumerate(H):
        c=t.rows[0].cells[i]; c.width=W[i]; shade(c,'0B0E11'); q=c.paragraphs[0]; run(q,zh,10,True,RGBColor(255,255,255)); q.add_run().add_break(); run(q,e,8,color=RGBColor(0xB8,0xF2,0x6A))
    tr=t.rows[0]._tr; trPr=tr.get_or_add_trPr(); hh=OxmlElement('w:tblHeader'); hh.set(qn('w:val'),'true'); trPr.append(hh)
    for n,(img,zh,e,tier,price,src) in enumerate(items,start):
        r=t.add_row(); cs=r.cells
        for i,c in enumerate(cs): c.width=W[i]; c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
        run(cs[0].paragraphs[0],str(n),14,True)
        th=f'/tmp/merch-review-th/{n}.jpg'; thumb(gdir+img,th)
        q=cs[1].paragraphs[0]; q.alignment=WD_ALIGN_PARAGRAPH.CENTER; q.add_run().add_picture(th,width=Cm(3.0))
        q=cs[2].paragraphs[0]; run(q,zh,13,True); q.add_run().add_break(); run(q,e,9,color=GREY)
        zt,et=TIER[tier].split(' ',1); q=cs[3].paragraphs[0]; run(q,zt,11,True); q.add_run().add_break(); run(q,et,8,color=GREY)
        run(cs[4].paragraphs[0],price,11,True)
        q=cs[5].paragraphs[0]
        if src: link(q,'1688',S[src])
        else: run(q,'估算',10); q.add_run().add_break(); run(q,'Estimate',8,color=GREY)
        q=cs[6].paragraphs[0]; run(q,'☐ 通过  ☐ 待定  ☐ 不做',10); q.add_run().add_break(); run(q,'Approve / Maybe / Cut',8,color=GREY)
        q=cs[6].add_paragraph(); run(q,'备注：',9,color=GREY)
table('第一辑：一个点，就够了','Drop 01 · 18 items',D1,1,G1)
table('第二辑：气场全开','Drop 02 · Aura farming · 8 items',D2,19,G2)
from docx.enum.section import WD_SECTION
for k,(zh,en,f) in enumerate((('第一辑完整设计稿','Drop 01 full sheet','/mnt/project-files/merch-snow/hotcoin-snow-merch-sheet.jpg'),('第二辑完整设计稿','Drop 02 full sheet','/mnt/project-files/merch-snow/hotcoin-snow-merch-sheet-jdm.jpg'))):
    ns=doc.add_section(WD_SECTION.NEW_PAGE); ns.orientation=WD_ORIENT.PORTRAIT; ns.page_width,ns.page_height=Cm(21),Cm(29.7)
    ns.left_margin=ns.right_margin=Cm(1.5); ns.top_margin=ns.bottom_margin=Cm(1.2)
    im=Image.open(f).convert('RGB'); hh=im.height//2
    for j in range(2):
        part=f'/tmp/merch-review-th/sheet{k}{j}.jpg'; im.crop((0,j*hh,im.width,(j+1)*hh)).save(part,quality=88)
        if j: doc.add_page_break()
        p=doc.add_paragraph(); run(p,zh,14,True); run(p,f'   {en} · {j+1}/2',10,color=GREY)
        p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.add_run().add_picture(part,width=Cm(18))
doc.save('/mnt/project-files/merch-snow/hotcoin-snow-merch-review.docx'); print('ok')
