import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { GoogleGenAI, Type, Schema } from '@google/genai';

const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

export const generatePreVisitSummary = async (req: Request, res: Response) => {
  try {
    const { appointmentId, symptoms } = req.body;

    // Create placeholder
    const record = await prisma.aISummary.create({
      data: {
        appointmentId,
        type: 'PRE_VISIT',
        status: 'PENDING'
      }
    });

    if (!ai) {
      await prisma.aISummary.update({
        where: { id: record.id },
        data: { status: 'FAILED' }
      });
      return res.status(503).json({ error: 'AI not configured' });
    }

    const prompt = `Analyse these symptoms and return:
- urgency level: Low / Medium / High
- chief complaint
- three suggested questions for the doctor

Symptoms: ${symptoms}`;

    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        urgencyLevel: { type: Type.STRING },
        chiefComplaint: { type: Type.STRING },
        suggestedQuestions: { 
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });

    const parsed = JSON.parse(response.text || '{}');

    await prisma.aISummary.update({
      where: { id: record.id },
      data: {
        status: 'SUCCESS',
        urgencyLevel: parsed.urgencyLevel,
        chiefComplaint: parsed.chiefComplaint,
        suggestedQuestions: parsed.suggestedQuestions
      }
    });

    res.json({ success: true });
  } catch (error: any) {
    console.error('AI Pre-visit error:', error);
    await prisma.aISummary.update({
      where: { appointmentId: req.body.appointmentId },
      data: { status: 'FAILED' }
    }).catch(console.error);
    res.status(500).json({ error: error.message });
  }
};

export const generatePostVisitSummary = async (req: Request, res: Response) => {
  try {
    const { appointmentId, notes } = req.body;

    const record = await prisma.aISummary.create({
      data: {
        appointmentId,
        type: 'POST_VISIT',
        status: 'PENDING'
      }
    });

    if (!ai) {
      await prisma.aISummary.update({
        where: { id: record.id },
        data: { status: 'FAILED' }
      });
      return res.status(503).json({ error: 'AI not configured' });
    }

    const prompt = `Convert these clinical notes into a patient-friendly summary with medication schedule and follow-up steps. Format as Markdown. Ensure a disclaimer is present.

Clinical Notes: ${notes}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    const patientSummary = response.text || '';

    await prisma.aISummary.update({
      where: { id: record.id },
      data: {
        status: 'SUCCESS',
        patientSummary: patientSummary + "\n\n*AI-generated patient-friendly summary. Follow your doctor's instructions and contact your healthcare provider if you have questions.*"
      }
    });

    res.json({ success: true });
  } catch (error: any) {
    console.error('AI Post-visit error:', error);
    await prisma.aISummary.update({
      where: { appointmentId: req.body.appointmentId },
      data: { status: 'FAILED' }
    }).catch(console.error);
    res.status(500).json({ error: error.message });
  }
};
