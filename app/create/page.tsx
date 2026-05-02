"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '../../supabase/client'; // 1. Import the Client tool

export default function CreateRecipe() {
  const router = useRouter();
  const supabase = createClient(); // 2. Initialize it right inside the component (No await needed here)

  const [isSubmitting, setIsSubmitting] = useState(false);

  // ... (the rest of your exact same form state and handlers stay here!)

  // Form State
  const [title, setTitle] = useState('');

  // Array States for Ingredients & Instructions
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [currentIngredient, setCurrentIngredient] = useState('');

  const [instructions, setInstructions] = useState<string[]>([]);
  const [currentInstruction, setCurrentInstruction] = useState('');

  // File State
  const [imageFile, setImageFile] = useState<File | null>(null);

  // --- Helper Functions to manage the arrays ---
  const addIngredient = (e: React.MouseEvent) => {
    e.preventDefault();
    if (currentIngredient.trim()) {
      setIngredients([...ingredients, currentIngredient.trim()]);
      setCurrentIngredient('');
    }
  };

  const addInstruction = (e: React.MouseEvent) => {
    e.preventDefault();
    if (currentInstruction.trim()) {
      setInstructions([...instructions, currentInstruction.trim()]);
      setCurrentInstruction('');
    }
  };

  // --- The Main Submit Handler ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let imageUrl = null;

      // PHASE 1: Upload the Image (if they selected one)
      if (imageFile) {
        const fileName = `${Date.now()}-${imageFile.name}`;

        const { error: uploadError } = await supabase.storage
          .from('recipe-images')
          .upload(fileName, imageFile);

        if (uploadError) throw new Error("Image upload failed: " + uploadError.message);

        const { data: publicUrlData } = supabase.storage
          .from('recipe-images')
          .getPublicUrl(fileName);

        imageUrl = publicUrlData.publicUrl;
      }

      // PHASE 2: Save everything to the Database
      const { error: dbError } = await supabase
        .from('recipes')
        .insert([
          {
            title: title,
            ingredients: ingredients,
            instructions: instructions,
            image_url: imageUrl
          }
        ]);

      if (dbError) throw new Error("Database insert failed: " + dbError.message);

      // PHASE 3: Success! Send user back to the homepage
      alert("Recipe created!");
      router.push('/');

    } catch (error: any) {
      alert(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Add a New Recipe</h1>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Title Input */}
        <div>
          <label className="block font-semibold mb-2">Recipe Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border p-2 rounded"
          />
        </div>

        {/* Ingredients Array Input */}
        <div>
          <label className="block font-semibold mb-2">Ingredients</label>
          <ul className="list-disc pl-5 mb-2 text-gray-700">
            {ingredients.map((ing, i) => <li key={i}>{ing}</li>)}
          </ul>
          <div className="flex gap-2">
            <input
              type="text"
              value={currentIngredient}
              onChange={(e) => setCurrentIngredient(e.target.value)}
              className="flex-1 border p-2 rounded"
              placeholder="e.g. 2 cups flour"
            />
            <button onClick={addIngredient} className="bg-gray-200 px-4 py-2 rounded font-semibold">Add</button>
          </div>
        </div>

        {/* Instructions Array Input */}
        <div>
          <label className="block font-semibold mb-2">Instructions</label>
          <ol className="list-decimal pl-5 mb-2 text-gray-700">
            {instructions.map((inst, i) => <li key={i}>{inst}</li>)}
          </ol>
          <div className="flex gap-2">
            <input
              type="text"
              value={currentInstruction}
              onChange={(e) => setCurrentInstruction(e.target.value)}
              className="flex-1 border p-2 rounded"
              placeholder="e.g. Preheat oven to 350 degrees"
            />
            <button onClick={addInstruction} className="bg-gray-200 px-4 py-2 rounded font-semibold">Add</button>
          </div>
        </div>

        {/* Image Upload */}
        <div>
          <label className="block font-semibold mb-2">Recipe Photo</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            className="w-full"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white font-bold py-3 rounded disabled:bg-gray-400"
        >
          {isSubmitting ? 'Saving...' : 'Save Recipe'}
        </button>

      </form>
    </main>
  );
}