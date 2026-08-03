import { supabase } from "@/integrations/supabase/client";

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  images: string[];
  category: string;
  stock_quantity: number;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export async function fetchProducts(): Promise<Product[]> {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching products from Supabase:", error);
      return [];
    }

    return data || [];
  } catch (err) {
    console.error("Fetch products error:", err);
    return [];
  }
}

export async function createProduct(input: {
  name: string;
  description: string;
  price: number;
  currency?: string;
  category: string;
  stockQuantity: number;
  isAvailable?: boolean;
  images?: string[];
}): Promise<{ product: Product | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from("products")
      .insert({
        name: input.name,
        description: input.description,
        price: input.price,
        currency: input.currency || "NGN",
        category: input.category,
        stock_quantity: input.stockQuantity,
        is_available: input.isAvailable ?? true,
        images: input.images || ["/assets/bloom.jpg"],
      })
      .select("*")
      .single();

    if (error) {
      return { product: null, error: error.message };
    }

    return { product: data, error: null };
  } catch (err) {
    return { product: null, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function updateProduct(
  productId: string,
  updates: Partial<{
    name: string;
    description: string;
    price: number;
    category: string;
    stock_quantity: number;
    is_available: boolean;
    images: string[];
  }>,
): Promise<{ success: boolean; error: string | null }> {
  try {
    const { error } = await supabase
      .from("products")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", productId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function deleteProduct(
  productId: string,
): Promise<{ success: boolean; error: string | null }> {
  try {
    const { error } = await supabase.from("products").delete().eq("id", productId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}
