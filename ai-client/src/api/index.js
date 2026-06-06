const BASE_URL = 'https://testuser1-task1-3847.infra.wsk17.dev';

function getToken() {
  return localStorage.getItem('api_token') || '';
}

async function request(method, path, body = null, isFormData = false) {
  const token = getToken();
  const headers = { 'X-API-TOKEN': token };
  if (!isFormData && body) {
    headers['Content-Type'] = 'application/json';
  }

  const options = { method, headers };
  if (body) {
    options.body = isFormData ? body : JSON.stringify(body);
  }

  const res = await fetch(`${BASE_URL}${path}`, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ status: res.status, title: res.statusText }));
    const error = new Error(err.title || err.detail || 'Unknown error');
    error.status = res.status;
    error.detail = err.detail;
    throw error;
  }
  if (res.status === 204) return null;
  return res.json();
}

// Services list (hardcoded since there's no /services endpoint)
export const SERVICES = [
  { id: 'chatterblast', name: 'ChatterBlast', description: 'AI Chatbot — chat with our intelligent bot', path: '/services/chatterblast' },
  { id: 'dreamweaver', name: 'DreamWeaver', description: 'Image Generator — create images from text', path: '/services/dreamweaver' },
  { id: 'mindreader', name: 'MindReader', description: 'Object Recognition — detect objects in images', path: '/services/mindreader' },
];

// Chat API
export const chatApi = {
  startConversation: (prompt) => request('POST', '/api/chat/conversation', { prompt }),
  continueConversation: (conversationId, prompt) => request('PUT', `/api/chat/conversation/${conversationId}`, { prompt }),
  getResponse: (conversationId) => request('GET', `/api/chat/conversation/${conversationId}`),
};

// Image Generation API
export const imageGenApi = {
  generate: (text_prompt) => request('POST', '/api/imagegeneration/generate', { text_prompt }),
  getStatus: (job_id) => request('GET', `/api/imagegeneration/status/${job_id}`),
  getResult: (job_id) => request('GET', `/api/imagegeneration/result/${job_id}`),
  upscale: (resource_id) => request('POST', '/api/imagegeneration/upscale', { resource_id }),
  zoomIn: (resource_id) => request('POST', '/api/imagegeneration/zoom/in', { resource_id }),
  zoomOut: (resource_id) => request('POST', '/api/imagegeneration/zoom/out', { resource_id }),
};

// Image Recognition API
export const imageRecognitionApi = {
  recognize: (imageFile) => {
    const fd = new FormData();
    fd.append('image', imageFile);
    return request('POST', '/api/imagerecognition/recognize', fd, true);
  },
};
