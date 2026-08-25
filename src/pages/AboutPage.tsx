import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui';
import { Github, FileText, Shield, CheckCircle2, AlertTriangle, Lock, Users, ArrowRight } from 'lucide-react';

export function AboutPage() {
  const { colors } = useTheme();

  return (
    <div className="page-container" style={{ paddingTop: '56px', paddingBottom: '80px' }}>
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>

        {/* Header */}
        <header style={{ marginBottom: '56px' }}>
          <p style={{
            fontSize: '12px',
            fontWeight: 600,
            color: colors.brand,
            textTransform: 'uppercase',
            letterSpacing: '1.5px',
            marginBottom: '12px',
          }}>
            Axolotl-PM
          </p>
          <h1 style={{
            fontSize: '36px',
            fontWeight: 700,
            color: colors.textPrimary,
            marginBottom: '16px',
            lineHeight: 1.2,
          }}>
            Plugin Registry
          </h1>
          <p style={{
            fontSize: '16px',
            color: colors.textSecondary,
            lineHeight: 1.7,
            maxWidth: '520px',
          }}>
            A community registry for PocketMine-MP plugins. <strong style={{ color: colors.brand, fontWeight: 600 }}>Axolotl-PM</strong> is dedicated to continuing PocketMine-MP development after its original repository was archived.
          </p>
        </header>

        {/* Principles */}
        <section style={{ marginBottom: '48px' }}>
          <h2 style={{
            fontSize: '11px',
            fontWeight: 600,
            color: colors.textMuted,
            textTransform: 'uppercase',
            letterSpacing: '1.2px',
            marginBottom: '16px',
          }}>
            Key Principles
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '12px',
          }}>
            {[
              { icon: <Github size={18} />, title: 'GitHub-native', desc: 'Fork + PR submission, no login required' },
              { icon: <Shield size={18} />, title: 'Safe', desc: 'Never clones or executes plugin code' },
              { icon: <Lock size={18} />, title: 'No hosting', desc: 'Downloads point directly to plugin repos' },
              { icon: <Users size={18} />, title: 'Human review', desc: 'Every plugin is verified before listing' },
            ].map(item => (
              <div key={item.title} style={{
                padding: '16px',
                backgroundColor: colors.card,
                borderRadius: '10px',
                border: `1px solid ${colors.border}`,
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '8px',
                }}>
                  <span style={{ color: colors.brand }}>{item.icon}</span>
                  <span style={{
                    fontSize: '13px',
                    fontWeight: 600,
                    color: colors.textPrimary,
                  }}>
                    {item.title}
                  </span>
                </div>
                <p style={{
                  fontSize: '13px',
                  color: colors.textSecondary,
                  margin: 0,
                  lineHeight: 1.5,
                }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section style={{ marginBottom: '48px' }}>
          <h2 style={{
            fontSize: '11px',
            fontWeight: 600,
            color: colors.textMuted,
            textTransform: 'uppercase',
            letterSpacing: '1.2px',
            marginBottom: '16px',
          }}>
            How It Works
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              {
                num: '01',
                title: 'Fork & Submit',
                desc: 'Fork the registry repo, add a YAML file in submissions/ with your plugin repo URL and category, then open a Pull Request.',
              },
              {
                num: '02',
                title: 'Automated Validation',
                desc: 'CI checks plugin.yml validity, verifies release exists with a .phar asset, and validates build attestation.',
              },
              {
                num: '03',
                title: 'Human Review',
                desc: 'A maintainer reviews the code and adds the "approved" label. No auto-approval.',
              },
              {
                num: '04',
                title: 'Published',
                desc: 'Your plugin appears in the registry. Data is refreshed every 6 hours automatically.',
              },
            ].map((step, i) => (
              <div key={i} style={{
                display: 'flex',
                gap: '16px',
                padding: '16px 20px',
                backgroundColor: colors.card,
                borderRadius: '10px',
                border: `1px solid ${colors.border}`,
              }}>
                <span style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: colors.brand,
                  fontVariantNumeric: 'tabular-nums',
                  flexShrink: 0,
                  minWidth: '24px',
                  paddingTop: '2px',
                }}>
                  {step.num}
                </span>
                <div>
                  <h3 style={{
                    fontSize: '14px',
                    fontWeight: 600,
                    color: colors.textPrimary,
                    marginBottom: '4px',
                  }}>
                    {step.title}
                  </h3>
                  <p style={{
                    fontSize: '13px',
                    color: colors.textSecondary,
                    lineHeight: 1.6,
                    margin: 0,
                  }}>
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Build Tiers */}
        <section style={{ marginBottom: '48px' }}>
          <h2 style={{
            fontSize: '11px',
            fontWeight: 600,
            color: colors.textMuted,
            textTransform: 'uppercase',
            letterSpacing: '1.2px',
            marginBottom: '16px',
          }}>
            Build Verification
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '14px 18px',
              backgroundColor: '#DCFCE7',
              borderRadius: '10px',
              border: '1px solid #86EFAC',
            }}>
              <CheckCircle2 size={20} color="#16A34A" />
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                <span style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#166534',
                }}>
                  Verified
                </span>
                <span style={{
                  fontSize: '13px',
                  color: '#166534',
                  opacity: 0.8,
                }}>
                  Cryptographic SLSA attestation from pmmp-plugin-actions
                </span>
              </div>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '14px 18px',
              backgroundColor: '#FEF3C7',
              borderRadius: '10px',
              border: '1px solid #FCD34D',
            }}>
              <AlertTriangle size={20} color="#B45309" />
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                <span style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#92400E',
                }}>
                  Unverified
                </span>
                <span style={{
                  fontSize: '13px',
                  color: '#92400E',
                  opacity: 0.8,
                }}>
                  No valid attestation (CI-built without attestation or manual upload)
                </span>
              </div>
            </div>
          </div>
          <p style={{
            fontSize: '12px',
            color: colors.textMuted,
            marginTop: '12px',
          }}>
            Note: github-actions[bot] is not a trust signal. Only SLSA attestation provides cryptographic proof.
          </p>
        </section>

        {/* Requirements */}
        <section style={{ marginBottom: '48px' }}>
          <h2 style={{
            fontSize: '11px',
            fontWeight: 600,
            color: colors.textMuted,
            textTransform: 'uppercase',
            letterSpacing: '1.2px',
            marginBottom: '16px',
          }}>
            Requirements
          </h2>
          <div style={{
            padding: '20px',
            backgroundColor: colors.card,
            borderRadius: '10px',
            border: `1px solid ${colors.border}`,
          }}>
            <ul style={{
              fontSize: '14px',
              color: colors.textSecondary,
              lineHeight: 2,
              paddingLeft: '20px',
              margin: 0,
            }}>
              <li>Public GitHub repository with a valid plugin.yml</li>
              <li>At least one stable release with a .phar asset</li>
              <li>Private repositories are not eligible</li>
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section style={{
          padding: '32px',
          backgroundColor: colors.card,
          borderRadius: '12px',
          border: `1px solid ${colors.border}`,
        }}>
          <h2 style={{
            fontSize: '16px',
            fontWeight: 600,
            color: colors.textPrimary,
            marginBottom: '8px',
          }}>
            Submit your plugin
          </h2>
          <p style={{
            fontSize: '14px',
            color: colors.textSecondary,
            marginBottom: '20px',
            lineHeight: 1.6,
          }}>
            Fork the registry repo, add your submission, and open a Pull Request.
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <a href="https://github.com/axolotl-pm/plugin-registry/fork" target="_blank" rel="noopener noreferrer">
              <Button size="sm" rightIcon={<ArrowRight size={14} />}>
                Fork Registry
              </Button>
            </a>
            <a href="https://github.com/axolotl-pm/plugin-registry/blob/main/CONTRIBUTING.md" target="_blank" rel="noopener noreferrer">
              <Button size="sm" variant="secondary" leftIcon={<FileText size={14} />}>
                Guide
              </Button>
            </a>
          </div>
        </section>

        {/* Footer */}
        <footer style={{
          marginTop: '48px',
          paddingTop: '24px',
          borderTop: `1px solid ${colors.border}`,
          display: 'flex',
          gap: '20px',
        }}>
          <a
            href="https://github.com/axolotl-pm/plugin-registry"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              color: colors.textMuted,
              textDecoration: 'none',
            }}
          >
            <Github size={14} />
            Registry
          </a>
          <a
            href="https://github.com/axolotl-pm/pmmp-plugin-actions"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              color: colors.textMuted,
              textDecoration: 'none',
            }}
          >
            <Github size={14} />
            CI Workflow
          </a>
        </footer>

      </div>
    </div>
  );
}
