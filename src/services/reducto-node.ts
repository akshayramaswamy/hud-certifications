// Reducto API Service for Node.js
// Uses process.env for API key (for use in build scripts)

import * as https from 'https';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const BASE_URL = 'https://platform.reducto.ai';

// Timeout for API calls (10 minutes for large documents)
const API_TIMEOUT_MS = 600000;

interface UploadResponse {
  file_id: string;
}

/**
 * Get the Reducto API key from environment
 */
function getApiKey(): string {
  const apiKey = process.env.VITE_REDUCTO_API_KEY;
  if (!apiKey || apiKey === 'your_api_key_here') {
    throw new Error('VITE_REDUCTO_API_KEY not configured in environment');
  }
  return apiKey;
}

/**
 * Download a file using curl (more reliable for S3 downloads)
 */
async function downloadFile(url: string): Promise<Buffer> {
  // Use curl with base64 encoding to safely capture binary data
  const { stdout } = await execAsync(`curl -sL --max-time 120 "${url}" | base64`, {
    maxBuffer: 50 * 1024 * 1024, // 50MB buffer
    encoding: 'utf-8',
  });

  return Buffer.from(stdout, 'base64');
}

/**
 * Fetch with timeout support
 */
async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs: number = API_TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Upload a document to Reducto and get a reducto:// URL
 *
 * @param file - Blob to upload
 * @returns reducto:// URL that can be used with other endpoints
 */
export async function uploadDocument(file: Blob): Promise<string> {
  const apiKey = getApiKey();

  const formData = new FormData();
  formData.append('file', file, 'document.pdf');

  const response = await fetchWithTimeout(`${BASE_URL}/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
    },
    body: formData,
  }, 60000); // 1 minute timeout for upload

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Reducto upload error: ${response.status} ${response.statusText} - ${errorText}`);
  }

  const data: UploadResponse = await response.json();

  console.log(`Reducto: Document uploaded, file_id: ${data.file_id}`);

  // file_id already includes reducto:// prefix
  return data.file_id;
}

/**
 * Edit a document using natural language instructions (async with polling)
 *
 * @param documentUrl - reducto:// URL or public URL to the document
 * @param instructions - Natural language instructions for editing
 * @returns Buffer of the edited document
 */
export async function editDocument(documentUrl: string, instructions: string): Promise<Blob> {
  const apiKey = getApiKey();

  // Use async endpoint for better reliability
  console.log('Submitting edit job to Reducto...');

  const submitResponse = await fetchWithTimeout(`${BASE_URL}/edit_async`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      document_url: documentUrl,
      edit_instructions: instructions,
    }),
  }, 60000);

  if (!submitResponse.ok) {
    const errorText = await submitResponse.text();
    throw new Error(`Reducto edit_async error: ${submitResponse.status} ${submitResponse.statusText} - ${errorText}`);
  }

  const submitData = await submitResponse.json();
  const jobId = submitData.job_id;

  if (!jobId) {
    throw new Error(`No job_id in response: ${JSON.stringify(submitData)}`);
  }

  console.log(`Reducto: Job submitted, job_id: ${jobId}`);

  // Poll for job completion
  const maxWaitMs = API_TIMEOUT_MS;
  const pollIntervalMs = 3000;
  const startTime = Date.now();

  while (Date.now() - startTime < maxWaitMs) {
    await new Promise(resolve => setTimeout(resolve, pollIntervalMs));

    const statusResponse = await fetchWithTimeout(`${BASE_URL}/job/${jobId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    }, 30000);

    if (!statusResponse.ok) {
      const errorText = await statusResponse.text();
      throw new Error(`Reducto job status error: ${statusResponse.status} - ${errorText}`);
    }

    const statusData = await statusResponse.json();
    console.log(`  Job status: ${statusData.status}`);

    if (statusData.status === 'Completed') {
      const resultUrl = statusData.result?.document_url || statusData.result?.url || statusData.document_url;
      if (!resultUrl) {
        throw new Error(`Job completed but no URL: ${JSON.stringify(statusData)}`);
      }

      console.log(`Reducto: Document edited, result URL: ${resultUrl}`);

      // Download the edited document using native HTTPS
      console.log('Downloading edited PDF...');
      const pdfBuffer = await downloadFile(resultUrl);
      return new Blob([pdfBuffer], { type: 'application/pdf' });
    }

    if (statusData.status === 'Failed') {
      throw new Error(`Reducto job failed: ${statusData.error || 'Unknown error'}`);
    }

    // Continue polling for Pending/Processing statuses
  }

  throw new Error('Reducto job timed out');
}
