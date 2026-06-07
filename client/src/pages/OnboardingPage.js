import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, api } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './OnboardingPage.css';

export default function OnboardingPage() {
  const { user, updateSettings } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);

  const steps = [
    { title: `Welcome, ${user?.name?.split(' ')[0]}! 👋`, subtitle: "Let's set up your personalized accessibility profile in just a few steps." },
    { title: 'AI Profile Setup', subtitle: "Our AI will suggest optimal settings based on your needs." },
    { title: "You're all set! ✨", subtitle: "Your profile is configured and ready to use." }
  ];

  const getAiSuggestion = async () => {
    setLoading(true);
    try {
      const res = await api.post('/ai/suggest-profile', {
        disabilityTypes: user?.disabilityTypes || [],
        description: ''
      });
      setAiSuggestion(res.data);
      setStep(2);
    } catch {
      toast.error('AI unavailable — you can configure settings manually.');
      setStep(2);
    } finally {
      setLoading(false);
    }
  };

  const applyAndContinue = async () => {
    if (aiSuggestion?.suggestedSettings) {
      await updateSettings(aiSuggestion.suggestedSettings);
      toast.success('AI settings applied!');
    }
    navigate('/dashboard');
  };

  return (
    <div className="onboarding-page">
      <div className="onboarding-bg" />
      <div className="onboarding-container animate-fadeIn">
        <div className="onboarding-progress">
          {steps.map((_, i) => (
            <div key={i} className={`progress-dot ${i <= step ? 'active' : ''}`} />
          ))}
        </div>

        <div className="onboarding-card">
          <h1 className="onboarding-title">{steps[step].title}</h1>
          <p className="onboarding-subtitle">{steps[step].subtitle}</p>

          {step === 0 && (
            <div className="onboarding-features">
              {[
                { icon: '🤖', title: 'AI-Powered', desc: 'Claude AI understands your needs and configures settings intelligently' },
                { icon: '⚡', title: 'Real-Time', desc: 'Changes apply instantly to any website via the browser extension' },
                { icon: '🔒', title: 'Your Data', desc: 'Settings stored securely, synced across devices' },
                { icon: '♿', title: 'Universal', desc: 'Works on any website — no site cooperation needed' }
              ].map(f => (
                <div key={f.title} className="feature-item">
                  <span className="feature-icon">{f.icon}</span>
                  <div>
                    <div className="feature-title">{f.title}</div>
                    <div className="feature-desc">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 1 && (
            <div className="ai-setup">
              {user?.disabilityTypes?.length > 0 && (
                <div className="profile-tags">
                  <p className="profile-tags-label">Your profile includes:</p>
                  <div className="tags-row">
                    {user.disabilityTypes.map(d => (
                      <span key={d} className="badge badge-accent">{d}</span>
                    ))}
                  </div>
                </div>
              )}
              <div className="ai-description">
                <div className="ai-icon">🤖</div>
                <p>Accessify AI will analyze your profile and suggest the optimal accessibility settings for a comfortable web experience.</p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="ai-result">
              {aiSuggestion?.suggestedSettings ? (
                <>
                  <div className="success-icon">✅</div>
                  <p className="result-text">AI has configured <strong>{Object.keys(aiSuggestion.suggestedSettings).length}</strong> accessibility settings tailored for you.</p>
                  <div className="settings-preview">
                    {Object.entries(aiSuggestion.suggestedSettings).slice(0, 6).map(([k, v]) => (
                      <div key={k} className="setting-chip">
                        <span className="setting-key">{k}</span>
                        <span className="setting-val">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="manual-setup">
                  <p>You can configure all settings manually from your dashboard.</p>
                </div>
              )}
            </div>
          )}

          <div className="onboarding-actions">
            {step === 0 && (
              <button className="btn btn-primary" onClick={() => setStep(1)}>Get started →</button>
            )}
            {step === 1 && (
              <div style={{ display: 'flex', gap: 12, flexDirection: 'column', width: '100%' }}>
                <button className="btn btn-primary" onClick={getAiSuggestion} disabled={loading}>
                  {loading ? <><span className="btn-spinner" />Analyzing your profile...</> : '🤖 Let AI configure my settings'}
                </button>
                <button className="btn btn-secondary" onClick={() => setStep(2)}>Skip, I'll configure manually</button>
              </div>
            )}
            {step === 2 && (
              <button className="btn btn-primary" onClick={applyAndContinue}>
                {aiSuggestion?.suggestedSettings ? 'Apply & go to dashboard →' : 'Go to dashboard →'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
