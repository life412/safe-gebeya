import { ShieldCheck, Tag, ShoppingCart, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

async function getProduct(id: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/${id}`, {
      cache: 'no-store' // Always fetch fresh product data for checkout
    });
    
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    return null;
  }
}

export default async function ProductPage({ params }: { params: { id: string } }) {
  const data = await getProduct(params.id);
  const product = data?.product ?? data;

  if (!product || !product.id) {
    notFound();
  }

  const sellerId = product.seller_id;
  const imageUrl = product.image_urls && product.image_urls.length > 0 ? product.image_urls[0] : null;

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Navbar/Header */}
      <nav className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href={`/store/${sellerId}`} className="flex items-center gap-2 text-gray-400 hover:text-white transition">
              <ChevronLeft className="h-5 w-5" />
              <span>Back to Store</span>
            </Link>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-6 w-6 text-blue-500" />
              <span className="font-bold tracking-tight">Safe-gebeya</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          {/* Left Column: Image */}
          <div className="space-y-6">
            <div className="aspect-square bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden relative">
              {imageUrl ? (
                <img 
                  src={imageUrl} 
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-600">
                  <Tag className="h-20 w-20 mb-4" />
                  <span className="text-lg">No image available</span>
                </div>
              )}
              <div className="absolute top-4 right-4 bg-gray-950/80 backdrop-blur px-3 py-1.5 rounded-lg text-sm font-mono border border-gray-700 text-gray-300 shadow-xl">
                Item Code: <span className="text-blue-400 font-bold">{product.item_code}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Details & Actions */}
          <div className="flex flex-col">
            <div className="mb-2">
              <span className="inline-block bg-blue-500/10 text-blue-400 text-xs font-bold uppercase tracking-wider py-1 px-3 rounded-full">
                {product.category}
              </span>
            </div>
            
            <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
            
            <div className="mb-8">
              <p className="text-4xl font-bold text-white">
                {product.price.toLocaleString()} <span className="text-xl font-medium text-gray-400">ETB</span>
              </p>
              <p className="text-sm text-gray-500 mt-2 flex items-center gap-1">
                <ShieldCheck className="h-4 w-4 text-green-500" /> Locked Escrow Price (No hidden buyer fees)
              </p>
            </div>

            <div className="prose prose-invert max-w-none mb-8">
              <h3 className="text-lg font-semibold border-b border-gray-800 pb-2 mb-4">Description</h3>
              <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{product.description}</p>
            </div>

            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div className="mb-10">
                <h3 className="text-lg font-semibold border-b border-gray-800 pb-2 mb-4">Specifications</h3>
                <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <tbody className="divide-y divide-gray-800">
                      {Object.entries(product.specifications).map(([key, value]) => (
                        <tr key={key} className="hover:bg-gray-800/50 transition-colors">
                          <th className="px-4 py-3 font-medium text-gray-400 capitalize bg-gray-900/50 w-1/3">
                            {key}
                          </th>
                          <td className="px-4 py-3 text-white">
                            {value as string}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="mt-auto pt-6 border-t border-gray-800">
              <div className="bg-blue-900/20 border border-blue-500/20 rounded-2xl p-6 flex flex-col gap-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="h-6 w-6 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-blue-100 mb-1">Buyer Protection Guarantee</h4>
                    <p className="text-sm text-blue-200/70 leading-relaxed">
                      Your payment is held securely in escrow. The seller only gets paid after you receive the item and confirm delivery.
                    </p>
                  </div>
                </div>
                
                <Link 
                  href={`/checkout/${product.id}`}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 shadow-xl shadow-blue-900/20"
                >
                  <ShoppingCart className="h-5 w-5" />
                  Proceed to Secure Checkout
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
