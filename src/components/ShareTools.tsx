import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Instagram,
  Linkedin,
  MessageCircle,
  Share2,
} from 'lucide-react';
import { ShareFormat } from '../types/quiz';
import { SHARE_FORMAT_SPECS, ShareCardExportData, downloadShareCardPng } from '../utils/cardExport';
import { playActionClickSound } from '../utils/soundEffects';

interface ShareToolsProps {
  format: ShareFormat;
  onChangeFormat: (format: ShareFormat) => void;
  exportData: Omit<ShareCardExportData, 'format'>;
  shareTitle: string;
  shareText: string;
  shareUrl: string;
  onTrackShare: (channel: string) => void;
  onTrackDownload: () => void;
}

const FORMAT_ORDER: ShareFormat[] = ['story', 'feed', 'linkedin'];

export function ShareTools({
  format,
  onChangeFormat,
  exportData,
  shareTitle,
  shareText,
  shareUrl,
  onTrackShare,
  onTrackDownload,
}: ShareToolsProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle');
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'done'>('idle');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [instagramGuideOpen, setInstagramGuideOpen] = useState(false);

  async function copyTextSafe(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }

  async function handleWebShare() {
    playActionClickSound();
    onTrackShare('web_share');
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        setFeedback('Shared via your device share sheet.');
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }

    const copied = await copyTextSafe(shareUrl);
    if (copied) {
      setCopyState('copied');
      setFeedback(
        'Native sharing is unavailable in this browser—your tracked referral link has been copied so you can paste it anywhere.'
      );
      window.setTimeout(() => setCopyState('idle'), 2600);
    } else {
      setFeedback(`Copy your tracked referral URL manually: ${shareUrl}`);
    }
  }

  async function handleCopyLink() {
    playActionClickSound();
    onTrackShare('copy_link');
    const ok = await copyTextSafe(shareUrl);
    if (ok) {
      setCopyState('copied');
      setFeedback('Tracked referral link copied to clipboard.');
      window.setTimeout(() => setCopyState('idle'), 2600);
    } else {
      setFeedback(`Manual copy URL: ${shareUrl}`);
    }
  }

  async function handleDownloadImage(targetFormat: ShareFormat = format) {
    playActionClickSound();
    setDownloadState('downloading');
    try {
      await downloadShareCardPng({
        ...exportData,
        format: targetFormat,
      });
      onTrackDownload();
      setDownloadState('done');
      const spec = SHARE_FORMAT_SPECS[targetFormat];
      setFeedback(`Downloaded ${spec.label} card (${spec.dimensionsText} PNG).`);
      window.setTimeout(() => setDownloadState('idle'), 2600);
    } catch {
      setDownloadState('idle');
      setFeedback('Image export is not supported in this browser.');
    }
  }

  async function handleInstagramWorkflow() {
    playActionClickSound();
    onTrackShare('instagram');
    setInstagramGuideOpen(true);
    const chosenFormat: ShareFormat = format === 'feed' ? 'feed' : 'story';
    if (format !== chosenFormat) {
      onChangeFormat(chosenFormat);
    }
    const caption = `${shareText}\n\nDiscover yours: ${shareUrl}`;
    await copyTextSafe(caption);
    await handleDownloadImage(chosenFormat);
    setFeedback(
      'Instagram card downloaded and caption copied. Open Instagram and upload manually—Brand DNA Quest never posts automatically.'
    );
  }

  async function handleLinkedInWorkflow() {
    playActionClickSound();
    onTrackShare('linkedin');
    const caption = `${shareText}\n\nTry Brand DNA Quest: ${shareUrl}`;
    await copyTextSafe(caption);
    const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
      shareUrl
    )}`;
    try {
      window.open(linkedInShareUrl, '_blank', 'noopener,noreferrer');
      setFeedback(
        'Opened LinkedIn share dialog and copied caption. Download the 1200 × 1200 LinkedIn card if you want to attach an image.'
      );
    } catch {
      setFeedback(
        `Copied LinkedIn caption & link. Visit LinkedIn and paste: ${shareUrl}`
      );
    }
  }

  function handleWhatsAppWorkflow() {
    playActionClickSound();
    onTrackShare('whatsapp');
    const waText = `${shareText} ${shareUrl}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(waText)}`;
    try {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      setFeedback('Opened WhatsApp share message with your tracked referral link.');
    } catch {
      setFeedback(`Share on WhatsApp by pasting: ${waText}`);
    }
  }

  return (
    <div className="mt-6 border-t border-[#1E1412]/10 pt-5">
      {/* Format Selector */}
      <div className="flex flex-col gap-2">
        <span className="font-mono-label text-[11px] font-medium uppercase text-[#57403B]">
          Card Format &amp; Dimensions
        </span>
        <div
          role="group"
          aria-label="Share card image format"
          className="flex flex-wrap gap-1.5 rounded-2xl border border-[#1E1412]/12 bg-[#FFF4E2] p-1.5"
        >
          {FORMAT_ORDER.map((fmt) => {
            const spec = SHARE_FORMAT_SPECS[fmt];
            const active = format === fmt;
            return (
              <button
                key={fmt}
                type="button"
                onClick={() => {
                  playActionClickSound();
                  onChangeFormat(fmt);
                }}
                aria-pressed={active}
                className={`min-h-[34px] flex-1 rounded-xl px-2.5 py-1 text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                  active
                    ? 'bg-[#1E1412] text-[#FFF4E2]'
                    : 'text-[#1E1412]/75 hover:text-[#1E1412]'
                }`}
              >
                {spec.label} ({spec.dimensionsText})
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Share Controls */}
      <div className="mt-4 space-y-2.5">
        <motion.button
          type="button"
          onClick={handleWebShare}
          whileHover={{ scale: 1.01, y: -1 }}
          whileTap={{ scale: 0.99 }}
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#D7192F] px-4 py-2.5 text-sm font-bold text-[#FFF4E2] whitespace-nowrap cursor-pointer transition-colors duration-150 hover:bg-[#BC1427]"
        >
          <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Share Result</span>
        </motion.button>

        <div className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2">
          <motion.button
            type="button"
            onClick={handleCopyLink}
            whileHover={{ scale: 1.01, y: -1 }}
            whileTap={{ scale: 0.99 }}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#1E1412]/20 bg-[#FFF4E2] px-3.5 py-2 text-xs font-bold text-[#1E1412] whitespace-nowrap cursor-pointer transition-colors duration-150 hover:bg-[#1E1412]/5"
          >
            {copyState === 'copied' ? (
              <>
                <Check className="h-4 w-4 shrink-0 text-[#D7192F]" aria-hidden="true" />
                <span>Link Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Copy Link</span>
              </>
            )}
          </motion.button>

          <motion.button
            type="button"
            onClick={() => handleDownloadImage(format)}
            disabled={downloadState === 'downloading'}
            whileHover={{ scale: 1.01, y: -1 }}
            whileTap={{ scale: 0.99 }}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#1E1412]/20 bg-[#FFF4E2] px-3.5 py-2 text-xs font-bold text-[#1E1412] whitespace-nowrap cursor-pointer transition-colors duration-150 hover:bg-[#1E1412]/5"
          >
            {downloadState === 'done' ? (
              <>
                <Check className="h-4 w-4 shrink-0 text-[#D7192F]" aria-hidden="true" />
                <span>Card Saved!</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Download PNG</span>
              </>
            )}
          </motion.button>
        </div>
      </div>

      {/* Platform Workflows: Instagram, LinkedIn, WhatsApp */}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleInstagramWorkflow}
          className="inline-flex min-h-[42px] flex-1 min-w-[140px] items-center justify-center gap-1.5 rounded-2xl border border-[#1E1412]/15 bg-[#FFFCF7] px-3 py-2 text-xs font-bold text-[#1E1412] whitespace-nowrap cursor-pointer transition-colors duration-150 hover:border-[#D7192F] hover:text-[#D7192F]"
        >
          <Instagram className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Instagram</span>
        </button>

        <button
          type="button"
          onClick={handleLinkedInWorkflow}
          className="inline-flex min-h-[42px] flex-1 min-w-[140px] items-center justify-center gap-1.5 rounded-2xl border border-[#1E1412]/15 bg-[#FFFCF7] px-3 py-2 text-xs font-bold text-[#1E1412] whitespace-nowrap cursor-pointer transition-colors duration-150 hover:border-[#3A1B4A] hover:text-[#3A1B4A]"
        >
          <Linkedin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>LinkedIn</span>
          <ExternalLink className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleWhatsAppWorkflow}
          className="inline-flex min-h-[42px] flex-1 min-w-[140px] items-center justify-center gap-1.5 rounded-2xl border border-[#1E1412]/15 bg-[#FFFCF7] px-3 py-2 text-xs font-bold text-[#1E1412] whitespace-nowrap cursor-pointer transition-colors duration-150 hover:border-[#F28C1B] hover:text-[#1E1412]"
        >
          <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>WhatsApp</span>
          <ExternalLink className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
        </button>
      </div>

      {instagramGuideOpen && (
        <div className="mt-3 rounded-2xl border border-[#1E1412]/12 bg-[#FFF4E2] p-3.5 text-xs leading-relaxed text-[#4E3B36]">
          <p className="font-bold text-[#1E1412]">Instagram Sharing Guide</p>
          <p className="mt-1">
            1. Upload the downloaded {SHARE_FORMAT_SPECS[format].dimensionsText} PNG to your
            Instagram Story or Feed. 2. Paste the copied caption &amp; add a Link sticker with your
            referral URL so friends can discover their Brand DNA.
          </p>
        </div>
      )}

      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 text-xs font-semibold leading-relaxed text-[#D7192F]"
        >
          {feedback}
        </p>
      )}
    </div>
  );
}
