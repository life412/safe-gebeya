'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ArrowLeft, Image as ImageIcon, Copy, CheckCircle, Loader2, Check } from 'lucide-react';
import Link from 'next/link';
import { apiClient } from '@/lib/api';

export default function CreateLink() {
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [generatedLink, setGeneratedLink] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [form, setForm] = useState({ name: '', price: '', category: '' });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await apiClient.post('/upload', formData);
      const baseOrigin = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api').replace(/\/api$/, '');
      setImageUrl(`${baseOrigin}${res.data.url}`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await apiClient.post('/products', {
        name: form.name,
        price: parseFloat(form.price),
        category: form.category,
        image_urls: imageUrl ? [imageUrl] : [],
      });

      const product = res.data?.product;
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      setGeneratedLink(`${origin}/checkout/${product?.item_code || product?.id}`);
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to generate payment link.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!generatedLink) return;
    navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (success) {
    return (
      <main className="p-4 max-w-md mx-auto space-y-8 animate-in fade-in zoom-in duration-300">
        <div className="text-center pt-8">
          <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} />
          </div>
          <h1 className="text-2xl font-bold">Link Generated Successfully!</h1>
          <p className="text-gray-500 mt-2">Your secure escrow link is ready to share.</p>
        </div>

        <Card>
          <p className="text-xs text-gray-500 uppercase font-semibold mb-4">Transaction Summary</p>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Item</span>
              <span className="font-medium">{form.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Price</span>
              <span className="font-medium">{Number(form.price).toLocaleString()} ETB</span>
            </div>
          </div>
        </Card>

        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">Escrow Link</p>
          <div className="flex gap-2">
            <input
              readOnly
              value={generatedLink}
              className="flex-1 rounded-xl border border-gray-200 bg-white/50 px-4 py-3 text-sm"
            />
            <Button variant="primary" onClick={handleCopy} type="button">
              {copied ? <Check size={18} /> : <Copy size={18} />} {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
        </div>

        <Link href="/seller/dashboard" className="block w-full">
          <Button variant="secondary" fullWidth>Back to dashboard</Button>
        </Link>
      </main>
    );
  }

  return (
    <main className="p-4 max-w-md mx-auto space-y-6">
      <header className="flex items-center gap-4 py-4">
        <Link href="/seller/dashboard">
          <button className="p-2 -ml-2 text-gray-500 hover:text-gray-800 rounded-full hover:bg-gray-100 transition-colors">
            <ArrowLeft size={24} />
          </button>
        </Link>
        <h1 className="text-xl font-semibold">Create Payment Link</h1>
      </header>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3">
          {error}
        </div>
      )}

      <form onSubmit={handleGenerate} className="space-y-6">
        <Input
          label="Item Name"
          placeholder="e.g. Vintage Leather Jacket"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />

        <Input
          label="Price (ETB)"
          type="number"
          min="1"
          step="0.01"
          placeholder="0.00"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          required
        />

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Photos</label>
          <label className="border-2 border-dashed border-gray-300 rounded-2xl p-8 flex flex-col items-center justify-center text-gray-500 bg-white/50 hover:bg-gray-50 transition-colors cursor-pointer">
            <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            {uploading ? (
              <Loader2 className="h-7 w-7 animate-spin text-blue-600 mb-2" />
            ) : (
              <ImageIcon size={32} className="mb-2" />
            )}
            <p className="font-medium text-sm">
              {imageUrl ? 'Photo uploaded!' : uploading ? 'Uploading...' : 'Add Photos'}
            </p>
            <p className="text-xs">{'<5 MB per file'}</p>
          </label>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700">Category</label>
          <select
            className="w-full rounded-xl border border-gray-200 bg-white/50 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#0066FF] transition-all appearance-none"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            required
          >
            <option value="">Select category</option>
            <option value="Electronics">Electronics</option>
            <option value="Clothing & Fashion">Clothing & Fashion</option>
            <option value="Shoes">Shoes</option>
            <option value="Phones & Computers">Phones & Computers</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3 text-sm text-blue-800">
          <div className="mt-0.5">🛡️</div>
          <p>Payments are held securely in escrow until delivery is confirmed.</p>
        </div>

        <Button type="submit" fullWidth disabled={loading || uploading}>
          {loading ? 'Generating...' : 'Generate Secure Link'}
        </Button>
      </form>
    </main>
  );
}
