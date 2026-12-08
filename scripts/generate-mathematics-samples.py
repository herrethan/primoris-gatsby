"""Generate Lorem ipsum mathematics previews while preserving their headings (requires ReportLab)."""
from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable

OUT = Path(__file__).resolve().parents[1] / 'static/downloads/mathematics'
SAMPLES = [
    ('pattern-detectives', 'Pattern detectives', 'Lower School', 'Mathematics + creative reasoning',
     'How can the same pattern be represented in different ways?',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore.']),
    ('measure-a-garden', 'Measure a garden', 'Lower School', 'Mathematics + design',
     'Can two gardens have the same perimeter and different areas?',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et.']),
    ('classroom-data', 'Our classroom in data', 'Lower School', 'Mathematics + observation',
     'How can we show what a collection contains?',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt.']),
    ('motion-and-graphs', 'Motion and graphs', 'Middle School', 'Mathematics + physics',
     'What does the slope of a distance-time graph tell us?',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.']),
    ('growing-patterns', 'Growing patterns in code', 'Middle School', 'Mathematics + computer science',
     'Can a short program describe a growing pattern?',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.']),
    ('plant-growth', 'What does a plant graph tell us?', 'Middle School', 'Mathematics + biology',
     'Does a graph alone explain why a plant grew?',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut.']),
    ('model-and-residuals', 'A model is a starting point', 'High School', 'Mathematics + data science',
     'How can the errors of a model help us improve it?',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim.']),
    ('optimization', 'Design under constraints', 'High School', 'Mathematics + design + calculus',
     'Which open box can hold the most?',
     ['Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
      'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor.']),
    ('proof-and-code', 'From computation to proof', 'High School', 'Mathematics + computer science',
     'What does a computer experiment establish, and what still needs proof?',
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
        story += [Spacer(1, 15), Paragraph('Reflect', styles['Heading3']), Paragraph('Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna.', styles['Task'])]
        doc.build(story)

if __name__ == '__main__':
    build()
