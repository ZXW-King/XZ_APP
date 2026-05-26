import { useRef, useState } from 'react';
import type { ParsePlanResponse } from '../../../shared/src/schema';
import { parsePlanText, transcribeAudio } from '../lib/api';
import type { FamilyMember, Plan } from '../types';

type PlanDraft = Omit<Plan, 'id' | 'createdAt' | 'updatedAt'>;

interface IntakePanelProps {
  members: FamilyMember[];
  referenceDate: string;
  providerStatus: string;
  onDraftReady: (draft: PlanDraft) => void;
}

export function IntakePanel({ members, referenceDate, providerStatus, onDraftReady }: IntakePanelProps) {
  const [text, setText] = useState('周五下午三点爸爸请假看儿子篮球赛');
  const [result, setResult] = useState<ParsePlanResponse | null>(null);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  function normalizeDraft(draft: ParsePlanResponse['draft']): PlanDraft {
    return {
      ...draft,
      reminderEnabled: false,
      reminderMinutesBefore: 0,
      reminderChannel: 'in-app'
    };
  }

  async function parseText(nextText = text) {
    if (!nextText.trim()) {
      setError('请输入要解析的事项描述。');
      return;
    }

    setIsBusy(true);
    setError('');
    try {
      const response = await parsePlanText({
        text: nextText,
        referenceDate,
        members: members.map(({ id, name, role }) => ({ id, name, role }))
      });
      setResult(response);
      setTranscript(nextText);
      onDraftReady(normalizeDraft(response.draft));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '智能解析失败，请改用手动输入。');
    } finally {
      setIsBusy(false);
    }
  }

  async function toggleRecording() {
    if (isRecording) {
      recorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (!navigator.mediaDevices || typeof MediaRecorder === 'undefined') {
      setError('当前浏览器不支持录音，请直接输入文字。');
      return;
    }

    setError('');
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    chunksRef.current = [];
    recorderRef.current = recorder;
    recorder.ondataavailable = (event) => chunksRef.current.push(event.data);
    recorder.onstop = async () => {
      stream.getTracks().forEach((track) => track.stop());
      setIsBusy(true);
      try {
        const audio = new Blob(chunksRef.current, { type: 'audio/webm' });
        const asr = await transcribeAudio(audio);
        setTranscript(asr.text);
        setText(asr.text);
        await parseText(asr.text);
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : '语音识别失败，请改用文字输入。');
      } finally {
        setIsBusy(false);
      }
    };
    recorder.start();
    setIsRecording(true);
  }

  return (
    <section className="intake-panel">
      <div className="section-heading">
        <p className="eyebrow">智能录入</p>
        <h2>说一句话，生成待确认计划</h2>
      </div>
      <p className="provider-status">{providerStatus}</p>
      <textarea value={text} onChange={(event) => setText(event.target.value)} rows={4} />
      <div className="intake-actions">
        <button className="primary-button" type="button" disabled={isBusy} onClick={() => parseText()}>
          {isBusy ? '处理中' : '解析文字'}
        </button>
        <button type="button" disabled={isBusy} onClick={toggleRecording}>
          {isRecording ? '停止录音' : '语音录入'}
        </button>
      </div>
      {error ? <p className="inline-error">{error}</p> : null}
      {transcript ? <p className="muted">识别文本：{transcript}</p> : null}
      {result ? (
        <div className="parse-result">
          <strong>{result.summary}</strong>
          <span>置信度 {Math.round(result.confidence * 100)}%</span>
          {result.missingFields.length > 0 ? <span>需补充：{result.missingFields.join('、')}</span> : <span>字段完整，可直接确认。</span>}
        </div>
      ) : null}
    </section>
  );
}
