"""Generate Lorem ipsum mathematics previews (requires ReportLab)."""
from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable

OUT = Path(__file__).resolve().parents[1] / 'static/downloads/mathematics'
SAMPLES = [
    ('pattern-detectives', 'Lorem ipsum', 'Lower School', 'Lorem ipsum dolor sit',
     'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore.']),
    ('measure-a-garden', 'Lorem ipsum dolor', 'Lower School', 'Lorem ipsum dolor',
     'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et.']),
    ('classroom-data', 'Lorem ipsum dolor sit', 'Lower School', 'Lorem ipsum dolor',
     'Lorem ipsum dolor sit amet consectetur adipiscing elit',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt.']),
    ('motion-and-graphs', 'Lorem ipsum dolor', 'Middle School', 'Lorem ipsum dolor',
     'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.']),
    ('growing-patterns', 'Lorem ipsum dolor sit', 'Middle School', 'Lorem ipsum dolor sit',
     'Lorem ipsum dolor sit amet consectetur adipiscing elit',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.']),
    ('plant-growth', 'Lorem ipsum dolor sit amet consectetur adipiscing', 'Middle School', 'Lorem ipsum dolor',
     'Lorem ipsum dolor sit amet consectetur adipiscing elit sed',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut.']),
    ('model-and-residuals', 'Lorem ipsum dolor sit amet consectetur', 'High School', 'Lorem ipsum dolor sit',
     'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim.']),
    ('optimization', 'Lorem ipsum dolor', 'High School', 'Lorem ipsum dolor sit amet',
     'Lorem ipsum dolor sit amet consectetur adipiscing',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor.']),
    ('proof-and-code', 'Lorem ipsum dolor sit', 'High School', 'Lorem ipsum dolor sit',
     'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut.']),
]

def build():
    OUT.mkdir(parents=True, exist_ok=True)
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(name='Brand', fontName='Helvetica-Bold', fontSize=10, textColor=colors.HexColor('#006d74'), spaceAfter=22))
    styles.add(ParagraphStyle(name='Task', fontName='Helvetica', fontSize=11, leading=17, spaceAfter=15))
    styles['Title'].alignment = TA_LEFT
    styles['Title'].textColor = colors.HexColor('#164d57')
    for slug, title, division, connection, question, tasks in SAMPLES:
        doc = SimpleDocTemplate(str(OUT / (slug + '.pdf')), pagesize=(612, 792), rightMargin=54, leftMargin=54, topMargin=48, bottomMargin=45, title=title, author='Primoris website draft')
        story = [Paragraph('PRIMORIS ACADEMY / MATHEMATICS', styles['Brand']), Paragraph(title, styles['Title']), Paragraph(division + ' | ' + connection, styles['Task']), HRFlowable(width='100%', color=colors.HexColor('#00a5ae')), Spacer(1, 18), Paragraph('Website sample - for review', styles['Heading3']), Paragraph('Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim.', styles['Task']), Paragraph(question, styles['Heading2'])]
        for i, task in enumerate(tasks, 1):
            story.append(Paragraph(str(i) + '. ' + task.replace('&', '&amp;').replace('<', '&lt;'), styles['Task']))
        story += [Spacer(1, 15), Paragraph('Lorem ipsum', styles['Heading3']), Paragraph('Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna.', styles['Task'])]
        doc.build(story)

if __name__ == '__main__':
    build()
