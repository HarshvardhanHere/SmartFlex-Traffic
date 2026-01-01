import React, { useState } from 'react';
import './WhitepaperModal.css';

interface WhitepaperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WhitepaperModal: React.FC<WhitepaperModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'core' | 'math' | 'economics' | 'audit'>('core');

  if (!isOpen) return null;

  return (
    <div className="whitepaper-overlay" onClick={onClose}>
      <div className="whitepaper-modal" onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="wp-header">
          <h2>SYSTEM ARCHITECTURE & LOGIC v2.0</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        {/* Navigation Tabs */}
        <div className="wp-tabs">
          <button 
            className={`wp-tab ${activeTab === 'core' ? 'active' : ''}`}
            onClick={() => setActiveTab('core')}
          >
            Core Philosophy
          </button>
          <button 
            className={`wp-tab ${activeTab === 'math' ? 'active' : ''}`}
            onClick={() => setActiveTab('math')}
          >
            Confidence Models
          </button>
          <button 
            className={`wp-tab ${activeTab === 'economics' ? 'active' : ''}`}
            onClick={() => setActiveTab('economics')}
          >
            Incentives (CRU)
          </button>
          <button 
            className={`wp-tab ${activeTab === 'audit' ? 'active' : ''}`}
            onClick={() => setActiveTab('audit')}
          >
            Final Audit Values
          </button>
        </div>

        {/* Content Area */}
        <div className="wp-content">
          
          {/* TAB 1: CORE PHILOSOPHY */}
          {activeTab === 'core' && (
            <div className="wp-section">
              <h3>1. Core System Models</h3>
              <p>
                Smart Flex Traffic does NOT optimize for speed. It optimizes for congestion relief 
                and route stability. The system accepts that latent capacity is not always available. 
                If no safe route exists, the system outputs "Do Nothing" rather than hallucinating a bad route.
              </p>

              <h4>1.1 Feasibility-First Routing</h4>
              <p>Before any optimization occurs, a hard "Feasibility Gate" is applied:</p>
              <div className="variable-list">
                <ul>
                  <li><strong>Vehicle Eligibility:</strong> Physical dimensions must fit lane width.</li>
                  <li><strong>Time Window:</strong> Last-seen-valid timestamp must be within 30 minutes.</li>
                  <li><strong>Authority Check:</strong> Any active police penalty immediately disqualifies the lane.</li>
                </ul>
              </div>

              <h4>1.2 Success Metrics (MARI)</h4>
              <p>The system measures success via the <strong>Main Artery Relief Index (MARI)</strong>:</p>
              <div className="math-box">
                Relief Score = V_moved × [ C_curr / (C_max - C_curr) ]
              </div>
              <p>
                As the main road approaches theoretical capacity (C_max), the value of diverting a single vehicle 
                increases exponentially.
              </p>
            </div>
          )}

          {/* TAB 2: MATH MODELS */}
          {activeTab === 'math' && (
            <div className="wp-section">
              <h3>2. Confidence Score Model</h3>
              <p>The trustworthiness of every lane is calculated in real-time using this master equation:</p>
              
              <div className="math-box">
                C_L(t) = δ_active · min( 90, C_base + C_trav + C_user - P_fail )
              </div>

              <div className="variable-list">
                <ul>
                  {/* FIX: Used &lt; for less than symbol */}
                  <li><strong>δ_active (Kill Switch):</strong> 1 if healthy, 0 if locked (C_L &lt; 55%).</li>
                  <li><strong>C_base (Base Trust):</strong> Daily baseline (carry-forward from yesterday).</li>
                  <li><strong>C_trav (History Bonus):</strong> Logarithmic growth from successful trips.</li>
                  <li><strong>P_fail (Penalty):</strong> Subtracted points for U-turns or standstills.</li>
                  <li><strong>Hard Cap:</strong> Confidence never exceeds 90%.</li>
                </ul>
              </div>

              <h4>2.1 Traversal Validation</h4>
              <p>
                We use a Harmonic Sum to ensure diminishing returns. You cannot "farm" confidence endlessly.
                The 1st car adds 5 points; the 100th car adds almost nothing.
              </p>
              <div className="math-box">
                 C_trav = Σ (k / i)  where k=5
              </div>

              <div className="alert-box">
                {/* FIX: Used &lt; for less than symbol */}
                ⚠️ KILL SWITCH RULE: If Confidence drops below 55%, the lane enters a HARD LOCK for 15 minutes.
              </div>
            </div>
          )}

          {/* TAB 3: ECONOMICS */}
          {activeTab === 'economics' && (
            <div className="wp-section">
              <h3>3. Incentive System (CRU)</h3>
              <p>Users are paid in Crypto-Relief Units (CRU) for relieving main artery stress.</p>

              <div className="math-box">
                Reward = Base_Rate × Artery_Stress_Multiplier × Distance_Factor
              </div>

              <h4>3.1 Detour & Flex Bands</h4>
              <p>To prevent unreasonable routing, detours are strictly capped based on trip length.</p>
              
              <table className="audit-table">
                <thead>
                  <tr>
                    <th>Trip Length</th>
                    <th>Max Detour Formula</th>
                    <th>Logic</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Under 5km</td>
                    <td>Flat 800m Cap</td>
                    <td>Cognitively easier for users to accept than percentages.</td>
                  </tr>
                  <tr>
                    <td>Over 5km</td>
                    <td>Max = √(TotalDistance)</td>
                    <td>Square root function provides diminishing detour allowance.</td>
                  </tr>
                </tbody>
              </table>

              <h4>3.2 Anti-Farming Frequency Cap</h4>
              <div className="variable-list">
                <ul>
                  <li><strong>Trips 1-2:</strong> 100% Reward</li>
                  <li><strong>Trip 3:</strong> 50% Reward</li>
                  <li><strong>Trip 4+:</strong> 0% Reward (No incentive for commercial overuse)</li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 4: AUDIT VALUES */}
          {activeTab === 'audit' && (
            <div className="wp-section">
              <h3>4. Finalized System Parameters</h3>
              <p>These values have been hardened for system stability and capital protection.</p>

              <table className="audit-table">
                <thead>
                  <tr>
                    <th>Variable</th>
                    <th>Final Value</th>
                    <th>Rationale</th>
                  </tr>
                </thead>
                <tbody>
                   <tr>
                    <td><strong>Kill Switch Threshold</strong></td>
                    <td>55%</td>
                    <td>Immediate lock if trust drops below half.</td>
                  </tr>
                  <tr>
                    <td><strong>Base Penalty (P_base)</strong></td>
                    <td>15 Points</td>
                    <td>A U-turn (1.5x severity) results in -22.5 pts, triggering immediate investigation.</td>
                  </tr>
                  <tr>
                    <td><strong>Recency Window</strong></td>
                    <td>30 Minutes</td>
                    <td>Traffic data older than 30 mins is operationally irrelevant.</td>
                  </tr>
                  <tr>
                    <td><strong>Proximity Radius</strong></td>
                    <td>750 Meters</td>
                    <td>500m was too tight for safe SUV entry vectors.</td>
                  </tr>
                  <tr>
                    <td><strong>Timeout Budget</strong></td>
                    <td>2000 ms</td>
                    {/* FIX: Used &gt; for greater than symbol */}
                    <td>If graph calculation takes &gt;2s, fail fast and default to main road.</td>
                  </tr>
                   <tr>
                    <td><strong>User Feedback Cap</strong></td>
                    <td>Max 5 Pts</td>
                    <td>User votes can never override physical GPS data.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};