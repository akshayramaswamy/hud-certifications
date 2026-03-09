// Reducto API Service
// AI-powered PDF form filling with natural language instructions

const REDUCTO_API_KEY = import.meta.env.VITE_REDUCTO_API_KEY;
const BASE_URL = 'https://platform.reducto.ai';

interface UploadResponse {
  file_id: string;
}

interface EditResponse {
  result: {
    type: string;
    url: string;
  };
}

interface AsyncEditResponse {
  job_id: string;
}

interface JobStatusResponse {
  status: 'Pending' | 'Processing' | 'Completed' | 'Failed';
  result?: {
    type: string;
    url: string;
  };
  error?: string;
}

/**
 * Check if Reducto API key is configured
 */
export function isReductoConfigured(): boolean {
  return !!REDUCTO_API_KEY && REDUCTO_API_KEY !== 'your_api_key_here';
}

/**
 * Upload a document to Reducto and get a reducto:// URL
 *
 * @param file - File or Blob to upload
 * @returns reducto:// URL that can be used with other endpoints
 */
export async function uploadDocument(file: File | Blob): Promise<string> {
  if (!isReductoConfigured()) {
    throw new Error('VITE_REDUCTO_API_KEY not configured in .env file');
  }

  const formData = new FormData();
  formData.append('file', file, 'document.pdf');

  const response = await fetch(`${BASE_URL}/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${REDUCTO_API_KEY}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Reducto upload error: ${response.status} ${response.statusText} - ${errorText}`);
  }

  const data: UploadResponse = await response.json();

  console.log(`Reducto: Document uploaded, file_id: ${data.file_id}`);

  return `reducto://${data.file_id}`;
}

/**
 * Edit a document using natural language instructions (synchronous)
 *
 * @param documentUrl - reducto:// URL or public URL to the document
 * @param instructions - Natural language instructions for editing
 * @returns Blob of the edited document
 */
export async function editDocument(documentUrl: string, instructions: string): Promise<Blob> {
  if (!isReductoConfigured()) {
    throw new Error('VITE_REDUCTO_API_KEY not configured in .env file');
  }

  const response = await fetch(`${BASE_URL}/edit`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${REDUCTO_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      document_url: documentUrl,
      edit_instructions: instructions,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Reducto edit error: ${response.status} ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();

  // Handle different response formats - API returns document_url directly
  const resultUrl = data.document_url || data.result?.url || data.url || data.output_url;
  if (!resultUrl) {
    console.log('Reducto edit response:', JSON.stringify(data, null, 2));
    throw new Error(`Unexpected Reducto edit response format`);
  }

  console.log(`Reducto: Document edited, result URL: ${resultUrl}`);

  // Download the edited document
  const pdfResponse = await fetch(resultUrl);
  if (!pdfResponse.ok) {
    throw new Error('Failed to download edited PDF from Reducto');
  }

  return pdfResponse.blob();
}

/**
 * Edit a document using natural language instructions (asynchronous)
 * Use for large documents or when you don't need immediate results
 *
 * @param documentUrl - reducto:// URL or public URL to the document
 * @param instructions - Natural language instructions for editing
 * @returns Job ID for checking status
 */
export async function editDocumentAsync(documentUrl: string, instructions: string): Promise<string> {
  if (!isReductoConfigured()) {
    throw new Error('VITE_REDUCTO_API_KEY not configured in .env file');
  }

  const response = await fetch(`${BASE_URL}/edit_async`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${REDUCTO_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      document_url: documentUrl,
      edit_instructions: instructions,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Reducto async edit error: ${response.status} ${response.statusText} - ${errorText}`);
  }

  const data: AsyncEditResponse = await response.json();

  console.log(`Reducto: Async job started, job_id: ${data.job_id}`);

  return data.job_id;
}

/**
 * Get the status of an async job
 *
 * @param jobId - Job ID from editDocumentAsync
 * @returns Job status and result URL if completed
 */
export async function getJobStatus(jobId: string): Promise<{
  status: 'Pending' | 'Processing' | 'Completed' | 'Failed';
  documentUrl?: string;
  error?: string;
}> {
  if (!isReductoConfigured()) {
    throw new Error('VITE_REDUCTO_API_KEY not configured in .env file');
  }

  const response = await fetch(`${BASE_URL}/job/${jobId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${REDUCTO_API_KEY}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Reducto job status error: ${response.status} ${response.statusText} - ${errorText}`);
  }

  const data: JobStatusResponse = await response.json();

  return {
    status: data.status,
    documentUrl: data.result?.url,
    error: data.error,
  };
}

/**
 * Helper: Poll for job completion
 *
 * @param jobId - Job ID to poll
 * @param maxWaitMs - Maximum time to wait in milliseconds (default: 60000)
 * @param pollIntervalMs - Interval between polls (default: 2000)
 * @returns Blob of the completed document
 */
export async function waitForJob(
  jobId: string,
  maxWaitMs: number = 60000,
  pollIntervalMs: number = 2000
): Promise<Blob> {
  const startTime = Date.now();

  while (Date.now() - startTime < maxWaitMs) {
    const status = await getJobStatus(jobId);

    if (status.status === 'Completed' && status.documentUrl) {
      const pdfResponse = await fetch(status.documentUrl);
      if (!pdfResponse.ok) {
        throw new Error('Failed to download completed PDF from Reducto');
      }
      return pdfResponse.blob();
    }

    if (status.status === 'Failed') {
      throw new Error(`Reducto job failed: ${status.error || 'Unknown error'}`);
    }

    // Wait before polling again
    await new Promise(resolve => setTimeout(resolve, pollIntervalMs));
  }

  throw new Error('Reducto job timed out');
}
