export class VoiceService {
  private websocket: WebSocket | null = null;
  private isConnected = false;
  private isRecording = false;
  private mediaRecorder: MediaRecorder | null = null;
  private audioStream: MediaStream | null = null;

  constructor(
    private onConnectionChange: (connected: boolean) => void,
    private onRecordingChange: (recording: boolean) => void,
    private onError: (error: string) => void
  ) {}

  async initialize(): Promise<boolean> {
    try {
      // Get signed URL from backend
      const response = await fetch('/api/convai/signed-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const data = await response.json();
      
      if (!response.ok) {
        // If no API key configured, show fallback
        if (data.fallbackUrl) {
          this.showFallbackModal(data.fallbackUrl);
          return false;
        }
        throw new Error(data.message);
      }

      // Connect to WebSocket
      await this.connectWebSocket();
      return true;
    } catch (error) {
      this.onError('Failed to initialize voice service: ' + (error as Error).message);
      return false;
    }
  }

  private async connectWebSocket(): Promise<void> {
    return new Promise((resolve, reject) => {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      this.websocket = new WebSocket(wsUrl);

      this.websocket.onopen = () => {
        console.log('Voice WebSocket connected');
        this.isConnected = true;
        this.onConnectionChange(true);
        resolve();
      };

      this.websocket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          this.handleWebSocketMessage(message);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.websocket.onclose = () => {
        console.log('Voice WebSocket disconnected');
        this.isConnected = false;
        this.onConnectionChange(false);
      };

      this.websocket.onerror = (error) => {
        console.error('Voice WebSocket error:', error);
        this.isConnected = false;
        this.onConnectionChange(false);
        reject(new Error('WebSocket connection failed'));
      };
    });
  }

  private handleWebSocketMessage(message: any) {
    switch (message.type) {
      case 'voice_started':
        console.log('Voice recording started');
        break;
      case 'voice_processing':
        console.log('Voice data being processed');
        break;
      case 'voice_ended':
        console.log('Voice recording ended');
        this.stopRecording();
        break;
      case 'error':
        this.onError(message.message);
        break;
    }
  }

  async startRecording(): Promise<boolean> {
    if (!this.isConnected || this.isRecording) {
      return false;
    }

    try {
      // Request microphone permission
      this.audioStream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000
        } 
      });

      // Create MediaRecorder
      this.mediaRecorder = new MediaRecorder(this.audioStream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0 && this.websocket?.readyState === WebSocket.OPEN) {
          // Convert to array buffer and send
          const reader = new FileReader();
          reader.onload = () => {
            this.websocket?.send(JSON.stringify({
              type: 'voice_data',
              data: Array.from(new Uint8Array(reader.result as ArrayBuffer))
            }));
          };
          reader.readAsArrayBuffer(event.data);
        }
      };

      this.mediaRecorder.start(100); // Send data every 100ms
      this.isRecording = true;
      this.onRecordingChange(true);

      // Notify server
      this.websocket?.send(JSON.stringify({ type: 'voice_start' }));

      return true;
    } catch (error) {
      this.onError('Failed to start recording: ' + (error as Error).message);
      return false;
    }
  }

  stopRecording() {
    if (!this.isRecording) return;

    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.stop();
    }

    if (this.audioStream) {
      this.audioStream.getTracks().forEach(track => track.stop());
      this.audioStream = null;
    }

    this.isRecording = false;
    this.onRecordingChange(false);

    // Notify server
    this.websocket?.send(JSON.stringify({ type: 'voice_end' }));
  }

  async toggleRecording(): Promise<boolean> {
    if (this.isRecording) {
      this.stopRecording();
      return false;
    } else {
      return await this.startRecording();
    }
  }

  disconnect() {
    this.stopRecording();
    
    if (this.websocket) {
      this.websocket.close();
      this.websocket = null;
    }
    
    this.isConnected = false;
    this.onConnectionChange(false);
  }

  private showFallbackModal(fallbackUrl: string) {
    // Create modal overlay
    const modal = document.createElement('div');
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
    `;

    const content = document.createElement('div');
    content.style.cssText = `
      background: white;
      padding: 24px;
      border-radius: 12px;
      max-width: 400px;
      text-align: center;
      margin: 16px;
    `;

    content.innerHTML = `
      <h3 style="margin: 0 0 16px 0; color: #E46A5E;">Voice Chat</h3>
      <p style="margin: 0 0 20px 0; color: #666;">
        Voice features require API configuration. You can try the voice guide directly:
      </p>
      <button id="voice-fallback-btn" style="
        background: #E46A5E;
        color: white;
        border: none;
        padding: 12px 24px;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        margin-right: 8px;
      ">
        Open Voice Guide
      </button>
      <button id="voice-close-btn" style="
        background: #f3f4f6;
        color: #374151;
        border: none;
        padding: 12px 24px;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
      ">
        Close
      </button>
    `;

    modal.appendChild(content);
    document.body.appendChild(modal);

    // Event listeners
    content.querySelector('#voice-fallback-btn')?.addEventListener('click', () => {
      window.open(fallbackUrl, '_blank');
      document.body.removeChild(modal);
    });

    content.querySelector('#voice-close-btn')?.addEventListener('click', () => {
      document.body.removeChild(modal);
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        document.body.removeChild(modal);
      }
    });
  }

  get connected() {
    return this.isConnected;
  }

  get recording() {
    return this.isRecording;
  }
}
