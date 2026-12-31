"""Arma la planilla que acompaña al ebook."""
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
V, R, A = '4B0F2B', 'FDE9F0', 'FFDF6B'
fill = lambda c: PatternFill('solid', fgColor=c); linea = Border(bottom=Side('thin', color='ECD6DE'))
wb = Workbook()
def hoja(t, titulo, nota, anchos, primera=False):
    w = wb.active if primera else wb.create_sheet(); w.title = t; w.sheet_view.showGridLines = False
    for i, a in enumerate(anchos): w.column_dimensions['ABCDEFGHIJ'[i]].width = a
    w['A1'] = titulo; w['A1'].font = Font(name='Arial', size=18, bold=True, color=V); w['A2'] = nota; w['A2'].font = Font(name='Arial', size=10, color='7A636D'); w.row_dimensions[1].height = 30
    return w
def enc(w, f, xs):
    for i, x in enumerate(xs, 1):
        c = w.cell(f, i, x); c.font = Font(name='Arial', bold=True, color='FFFFFF'); c.fill = fill(V); c.alignment = Alignment(vertical='center', wrap_text=True)
    w.row_dimensions[f].height = 24
def fila(w, f, xs, edit=(), fmt={}):
    for i, x in enumerate(xs, 1):
        c = w.cell(f, i, x); c.font = Font(name='Arial', size=11); c.border = linea; c.alignment = Alignment(vertical='center', wrap_text=True)
        if i in edit: c.fill = fill(A)
        if i in fmt: c.number_format = fmt[i]
U, PC = '"USD" #,##0', '0%'
w = hoja('Precio', 'Cuánto cobrar', 'Cambiá solo las celdas amarillas.', [40, 14, 16], True); enc(w, 4, ['Concepto', 'Tu dato', 'Subtotal'])
fila(w, 5, ['Precio por video', 45, None], (2,), {2: U}); fila(w, 6, ['Cantidad de videos', 3, '=B5*B6'], (2,), {3: U})
fila(w, 7, ['Uso en anuncios por 30 días (recargo)', .3, '=C6*B7'], (2,), {2: PC, 3: U}); fila(w, 8, ['Ganchos extra (cantidad)', 0, '=B8*B9'], (2,), {3: U})
fila(w, 9, ['Precio por gancho extra', 10, None], (2,), {2: U}); fila(w, 10, ['Material crudo (recargo, 0 si no va)', 0, '=C6*B10'], (2,), {2: PC, 3: U})
fila(w, 11, ['Exclusividad por mes (recargo, 0 si no va)', 0, '=C6*B11'], (2,), {2: PC, 3: U}); fila(w, 12, ['Urgencia (recargo, 0 si no va)', 0, '=C6*B12'], (2,), {2: PC, 3: U})
fila(w, 13, ['Comisión de plataforma (0 si es directo)', 0, '=-SUM(C6:C12)*B13'], (2,), {2: PC, 3: U})
fila(w, 15, ['Total para la marca', None, '=SUM(C6:C12)'], (), {3: U}); fila(w, 16, ['Lo que te queda', None, '=C15+C13'], (), {3: U}); fila(w, 17, ['Horas que te lleva', 8, '=IF(B17>0,C16/B17,0)'], (2,), {3: '"USD" #,##0.0" por hora"'})
fila(w, 18, ['Cotización del dólar que usás', None, '=IF(B18>0,C15*B18,"Cargá el dólar")'], (2,), {2: '"$" #,##0', 3: '"$" #,##0'})
for f in (15, 16):
    for c in 'ABC': w[f'{c}{f}'].font = Font(name='Arial', size=13, bold=True, color=V); w[f'{c}{f}'].fill = fill(R)
w = hoja('Meta', 'Cuántas marcas contactar', 'Los porcentajes son una estimación. Reemplazalos por los tuyos cuando tengas 50 contactos.', [44, 16]); enc(w, 4, ['Concepto', 'Valor'])
for f, x in enumerate([('Tu meta', 1000, U), ('Lo que te queda por pack', '=Precio!C16', U), ('Packs que compra cada marca', 1, '0'), ('Ventas cada 100 contactos', 2, '0.0'), ('Contactos por día', 15, '0'), ('Packs necesarios', '=ROUNDUP(B5/B6,0)', '0'), ('Marcas que tienen que comprar', '=ROUNDUP(B10/B7,0)', '0'), ('Contactos necesarios', '=ROUNDUP(B11/B8*100,0)', '0'), ('Días hábiles de contacto', '=ROUNDUP(B12/B9,0)', '0')], 5):
    fila(w, f, x[:2], (2,) if f in (5, 7, 8, 9) else (), {2: x[2]})
w = hoja('Marcas', 'Seguimiento de marcas', 'Poné la fecha del primer contacto. Los seguimientos se calculan solos y se pintan cuando toca escribir.', [22, 16, 26, 36, 14, 14, 14, 18, 14, 26]); enc(w, 4, ['Marca', 'Rubro', 'Contacto', 'Qué viste en sus anuncios', 'Primer contacto', 'Seguimiento', 'Último', 'Estado', 'USD', 'Notas'])
for f in range(5, 305):
    fila(w, f, [None]*4 + [None, f'=IF(E{f}="","",E{f}+3)', f'=IF(E{f}="","",E{f}+10)', None, None, None], (5, 8), {5: 'dd/mm', 6: 'dd/mm', 7: 'dd/mm', 9: U})
dv = DataValidation(type='list', formula1='"Contactada,Respondió,Propuesta enviada,Vendido,Repitió,No por ahora"', allow_blank=True); w.add_data_validation(dv); dv.add('H5:H304')
for c in 'FG': w.conditional_formatting.add(f'{c}5:{c}304', FormulaRule(formula=[f'AND({c}5<>"",{c}5<=TODAY(),$H5="Contactada")'], fill=fill('F9BFD3'), font=Font(bold=True, color=V)))
w.freeze_panes = 'B5'
w = hoja('Tablero', 'Cómo venís', 'Se completa solo con la hoja Marcas.', [36, 16]); enc(w, 4, ['Número', 'Valor'])
for f, x in enumerate([('Marcas contactadas', '=COUNT(Marcas!E5:E304)', '0'), ('Respondieron', '=SUM(COUNTIF(Marcas!H5:H304,"Respondió"),COUNTIF(Marcas!H5:H304,"Propuesta enviada"),B7)', '0'), ('Compraron', '=COUNTIF(Marcas!H5:H304,"Vendido")+COUNTIF(Marcas!H5:H304,"Repitió")', '0'), ('Porcentaje de respuesta', '=IF(B5=0,0,B6/B5)', '0.0%'), ('Ventas cada 100 contactos', '=IF(B5=0,0,B7/B5*100)', '0.0'), ('USD vendidos', '=SUMIF(Marcas!H5:H304,"Vendido",Marcas!I5:I304)+SUMIF(Marcas!H5:H304,"Repitió",Marcas!I5:I304)', U), ('Avance hacia tu meta', '=IF(Meta!B5=0,0,B10/Meta!B5)', PC)], 5): fila(w, f, x[:2], (), {2: x[2]})
w = hoja('30 días', 'Plan de 30 días', 'Marcá con una x lo que hiciste.', [8, 70, 12]); enc(w, 4, ['Día', 'Qué hacés', 'Hecho'])
P = ['Leé los capítulos 1 y 2. Elegí tu ruta', 'Puntaje de rubros. Quedate con dos', 'Lista de 30 marcas. Armá el set', 'Ajustes del celular y diez pruebas de cámara', 'Escribí los seis guiones y grabá la pieza 1', 'Grabá las piezas 2 y 3', 'Editá las tres y mostráselas a alguien', 'Grabá las piezas 4 y 6', 'Pieza 5: dos ganchos nuevos para la 1', 'Editá todo. Armá tu tarifario', 'Publicá el link y ordená tu Instagram', 'Adaptá los mensajes. 15 contactos', 'Perfil en dos plataformas y 15 contactos', 'Medio de cobro listo y 15 contactos'] + ['15 contactos, seguimientos y postulaciones']*5 + ['Revisá los números. Cambiá una sola cosa', 'Descanso o una pieza nueva'] + ['15 contactos, 4 agencias y grabar lo vendido']*5 + ['Último seguimiento a los de la semana 2', '15 contactos. Preguntá cómo rindió lo entregado', 'Ofrecé el mensual a quien ya compró', 'Balance y plan del mes que viene']
assert len(P) == 30
for i, t in enumerate(P, 1): fila(w, i + 4, [i, t, None], (3,))
wb.save('planilla-primeros-mil.xlsx')
