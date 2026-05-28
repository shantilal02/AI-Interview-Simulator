from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
import io

def generate_pdf_report(report_data: dict) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=0.5*inch, bottomMargin=0.5*inch)
    styles = getSampleStyleSheet()
    story = []

    title_style = ParagraphStyle('Title', parent=styles['Title'], fontSize=22, textColor=colors.HexColor('#1a1a2e'), spaceAfter=8)
    h2_style = ParagraphStyle('H2', parent=styles['Heading2'], fontSize=14, textColor=colors.HexColor('#16213e'), spaceAfter=4)
    body_style = ParagraphStyle('Body', parent=styles['Normal'], fontSize=11, spaceAfter=4)

    story.append(Paragraph("🎯 AI Interview Performance Report", title_style))
    story.append(Paragraph(f"Role: {report_data.get('role', 'N/A').replace('_', ' ').title()}", body_style))
    story.append(Spacer(1, 0.2*inch))

    # Scores Table
    story.append(Paragraph("📊 Score Breakdown", h2_style))
    scores = report_data.get('scores', {})
    score_data = [
        ["Metric", "Score"],
        ["Technical", f"{scores.get('technical_score', 0):.1f}/10"],
        ["Communication", f"{scores.get('communication_score', 0):.1f}/10"],
        ["Confidence", f"{scores.get('confidence_score', 0):.1f}/10"],
        ["Emotional Stability", f"{scores.get('emotional_stability', 0):.1f}/10"],
        ["Eye Contact", f"{scores.get('eye_contact_score', 0):.1f}/10"],
        ["OVERALL", f"{scores.get('overall_score', 0):.1f}/10"],
    ]
    t = Table(score_data, colWidths=[3*inch, 2*inch])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a1a2e')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, -1), (-1, -1), colors.HexColor('#0f3460')),
        ('TEXTCOLOR', (0, -1), (-1, -1), colors.white),
        ('GRID', (0, 0), (-1, -1), 1, colors.lightgrey),
        ('ALIGN', (1, 0), (1, -1), 'CENTER'),
        ('FONTSIZE', (0, 1), (-1, -1), 11),
        ('ROWBACKGROUNDS', (0, 1), (-1, -2), [colors.white, colors.HexColor('#f0f4ff')]),
    ]))
    story.append(t)
    story.append(Spacer(1, 0.2*inch))

    # Recommendation
    rec = report_data.get('hiring_recommendation', 'Maybe')
    rec_color = '#27ae60' if 'Yes' in rec else '#e74c3c' if rec == 'No' else '#f39c12'
    story.append(Paragraph(f"🏆 Hiring Recommendation: <font color='{rec_color}'><b>{rec}</b></font>", h2_style))
    story.append(Spacer(1, 0.15*inch))

    # Summary
    story.append(Paragraph("📋 Interview Summary", h2_style))
    story.append(Paragraph(report_data.get('summary', 'N/A'), body_style))
    story.append(Spacer(1, 0.15*inch))

    # Strengths
    story.append(Paragraph("✅ Strengths", h2_style))
    for s in report_data.get('strengths', []):
        story.append(Paragraph(f"• {s}", body_style))
    story.append(Spacer(1, 0.1*inch))

    # Weaknesses
    story.append(Paragraph("⚠️ Areas for Improvement", h2_style))
    for w in report_data.get('weaknesses', []):
        story.append(Paragraph(f"• {w}", body_style))
    story.append(Spacer(1, 0.1*inch))

    # Suggestions
    story.append(Paragraph("💡 AI Suggestions", h2_style))
    for sg in report_data.get('suggestions', []):
        story.append(Paragraph(f"→ {sg}", body_style))
    story.append(Spacer(1, 0.1*inch))

    # Skill Gaps
    story.append(Paragraph("🎯 Skill Gaps to Fill", h2_style))
    for sk in report_data.get('skill_gaps', []):
        story.append(Paragraph(f"• {sk}", body_style))

    doc.build(story)
    buffer.seek(0)
    return buffer.read()

def calculate_scores(qa_history: list, emotion_logs: list, voice_logs: list) -> dict:
    # Technical score from QA evaluations
    tech_scores = [qa.get('evaluation', {}).get('score', 5) for qa in qa_history if qa.get('evaluation')]
    technical = sum(tech_scores) / len(tech_scores) if tech_scores else 5.0

    # Confidence from voice logs
    voice_confidences = [v.get('voice_confidence', 50) for v in voice_logs if v]
    confidence = (sum(voice_confidences) / len(voice_confidences) / 10) if voice_confidences else 5.0

    # Communication from voice
    comm_scores = []
    for v in voice_logs:
        wpm = v.get('speaking_speed_wpm', 0)
        fillers = v.get('filler_word_count', 0)
        score = 8.0
        if not (80 <= wpm <= 180):
            score -= 1.5
        score -= min(fillers * 0.5, 3)
        comm_scores.append(max(1, score))
    communication = sum(comm_scores) / len(comm_scores) if comm_scores else 5.0

    # Emotional stability
    positive_emotions = ['happy', 'neutral', 'surprise']
    if emotion_logs:
        pos_count = sum(1 for e in emotion_logs if e.get('dominant_emotion') in positive_emotions)
        emotional_stability = (pos_count / len(emotion_logs)) * 10
    else:
        emotional_stability = 6.0

    # Eye contact
    if emotion_logs:
        eye_contact_vals = [e.get('eye_contact_score', 5) for e in emotion_logs]
        eye_contact = sum(eye_contact_vals) / len(eye_contact_vals)
    else:
        eye_contact = 5.0

    overall = (technical * 0.35 + communication * 0.25 + confidence * 0.20 + emotional_stability * 0.10 + eye_contact * 0.10)

    return {
        "technical_score": round(min(10, technical), 2),
        "communication_score": round(min(10, communication), 2),
        "confidence_score": round(min(10, confidence), 2),
        "emotional_stability": round(min(10, emotional_stability), 2),
        "eye_contact_score": round(min(10, eye_contact), 2),
        "overall_score": round(min(10, overall), 2),
    }