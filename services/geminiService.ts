import { GoogleGenAI } from '@google/genai';
import type { Citation } from '../types';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function* streamGroundedResponse(
  query: string,
  files: File[]
): AsyncGenerator<{ textChunk?: string; citations?: Citation[]; isFinal: boolean }> {
  console.log("Simulating Gemini API stream with query:", query);
  console.log("Using files in corpus:", files.map(f => f.name));

  if (query.toLowerCase().includes('error')) {
    throw new Error("Simulated API error.");
  }

  const availableDocs = files.map(f => f.name);
  let mockText = `I couldn't find specific information for "${query}" in the provided documents. Please try a different query or upload more relevant files.`;
  let mockCitations: Citation[] = [];

  const hasRelevantDocs = availableDocs.some(name => name.toLowerCase().includes('limitations') || name.toLowerCase().includes('methodology'));

  if (query.toLowerCase().includes('summarize')) {
    mockText = `This document provides a comprehensive overview of research methodologies, detailing both qualitative and quantitative approaches. It emphasizes the importance of selecting the appropriate study design to ensure the validity and reliability of research findings. Key sections cover data collection techniques, sampling strategies, and ethical considerations in research.`;
  } else if (query.toLowerCase().includes('analyze')) {
      mockText = `After analyzing the provided documents, several key themes and potential research gaps emerge. 

**Novel Contributions:**
One document proposes a novel framework for data analysis that challenges existing paradigms [1]. 

**Conflicting Findings:**
There appears to be a conflict regarding the efficacy of Treatment A. While one study suggests positive outcomes, another indicates it is no better than a placebo [2].

**Research Gaps:**
None of the documents adequately address the long-term implications of these findings, presenting a clear gap for future research.`;
      mockCitations = [
         { documentName: availableDocs[0] || "document1.pdf", pageNumber: 8, text: '...a new framework for data analysis...'},
         { documentName: availableDocs[1] || "document2.pdf", pageNumber: 23, text: '...Treatment A shows no statistical advantage...'}
      ];
  } else if (files.length > 0 && hasRelevantDocs && (query.toLowerCase().includes('limitation') || query.toLowerCase().includes('weakness'))) {
    mockText = `Based on the provided studies, a key limitation identified is the "small sample size," which may affect the generalizability of the findings [1]. Another cited weakness is the "lack of a longitudinal design," preventing conclusions about long-term effects [2].`;
    mockCitations = [
      {
        documentName: availableDocs.find(name => name.toLowerCase().includes('methodology')) || 'Methodology_Review_2023.pdf',
        pageNumber: 15,
        text: '...our study’s primary limitation is its small sample size...',
      },
      {
        documentName: availableDocs.find(name => name.toLowerCase().includes('limitations')) || 'Limitations_of_Modern_Studies.pdf',
        pageNumber: 42,
        text: '...the research is constrained by the lack of a longitudinal design...',
      },
    ];
  } else if (files.length > 0) {
    mockText = `I have analyzed the documents you provided regarding "${query}". The synthesis suggests a multi-faceted approach is necessary. For example, one document highlights the importance of statistical rigor, while another emphasizes qualitative context. A comprehensive answer would integrate both perspectives.`;
  }

  // Simulate streaming response
  const words = mockText.split(' ');
  for (let i = 0; i < words.length; i++) {
    const isLastWord = i === words.length - 1;
    yield { textChunk: words[i] + (isLastWord ? '' : ' '), isFinal: false };
    await sleep(50);
  }

  yield { citations: mockCitations, isFinal: true };
};