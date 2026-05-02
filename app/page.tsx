import { createClient } from '../supabase/server'; // 1. Import the Server tool
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const supabase = await createClient(); // 2. You MUST await the creation of the server client!

  const { data: recipes, error } = await supabase
    .from('recipes')
    .select('*')
    .order('created_at', { ascending: false });


  if (error) {
    return <div className="p-8 text-red-500">Error fetching recipes: {error.message}</div>;
  }

  return (
    <main className="p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-extrabold text-gray-900">My Digital Kitchen</h1>
        {/* A button to go to your new Create page */}
        <Link
          href="/create"
          className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          + Add Recipe
        </Link>
      </div>

      {/* The Grid of Recipes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {recipes?.map((recipe) => (
          <div key={recipe.id} className="border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition">

            {/* The Image (If they uploaded one) */}
            {recipe.image_url ? (
              <img
                src={recipe.image_url}
                alt={recipe.title}
                className="w-full h-48 object-cover"
              />
            ) : (
              <div className="w-full h-48 bg-gray-100 flex items-center justify-center text-gray-400">
                No Image Provided
              </div>
            )}

            {/* The Recipe Details */}
            <div className="p-5">
              <h2 className="text-2xl font-bold text-gray-800 mb-3">{recipe.title}</h2>

              <div className="mb-4">
                <h3 className="font-semibold text-gray-700">Ingredients ({recipe.ingredients?.length || 0})</h3>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {recipe.ingredients ? recipe.ingredients.join(' • ') : 'None listed'}
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-700">Steps ({recipe.instructions?.length || 0})</h3>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {recipe.instructions ? recipe.instructions.join(' • ') : 'No steps provided'}
                </p>
              </div>
            </div>

          </div>
        ))}

        {/* Empty State */}
        {recipes?.length === 0 && (
          <div className="col-span-full p-12 text-center text-gray-500 bg-gray-50 rounded-xl">
            Your kitchen is empty. Click "+ Add Recipe" to get started!
          </div>
        )}
      </div>
    </main>
  );
}