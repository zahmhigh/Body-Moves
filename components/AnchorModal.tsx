'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

interface AnchorModalProps {
  isOpen: boolean;
  onComplete: (anchorLine: string, notes?: string) => void;
  onClose: () => void;
}

export default function AnchorModal({ isOpen, onComplete, onClose }: AnchorModalProps) {
  const [anchorLine, setAnchorLine] = useState('');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (anchorLine.trim().length >= 3) {
      onComplete(anchorLine.trim(), notes.trim() || undefined);
      setAnchorLine('');
      setNotes('');
    }
  };

  const isValid = anchorLine.trim().length >= 3;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Complete Your Ritual</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close modal"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="anchorLine" className="block text-sm font-medium text-gray-700 mb-2">
              Because I moved my body today, I feel…
            </label>
            <textarea
              id="anchorLine"
              value={anchorLine}
              onChange={(e) => setAnchorLine(e.target.value)}
              placeholder="Complete this sentence with how you feel..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
              rows={3}
              required
              minLength={3}
            />
            <p className="text-sm text-gray-500 mt-1">
              Minimum 3 characters required
            </p>
          </div>

          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
              Notes (optional)
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional thoughts or observations..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
              rows={2}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValid}
              className="flex-1 btn-success disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Complete Session
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
