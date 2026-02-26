import { NextResponse } from 'next/server';
import { getJson } from 'serpapi';

/**
 * Real Scraping Engine using SerpApi (Google Shopping)
 */

async function searchRealPrices(query: string, location?: string) {
    const apiKey = process.env.SERPAPI_API_KEY;

    if (!apiKey) {
        throw new Error('SERPAPI_API_KEY is not configured');
    }

    const performSearch = async (loc?: string) => {
        try {
            const searchParams: any = {
                engine: "google_shopping",
                q: query,
                google_domain: "google.com.br",
                gl: "br",
                hl: "pt",
                api_key: apiKey
            };

            if (loc) {
                searchParams.location = loc;
            }

            const response = await getJson(searchParams);
            return response.shopping_results || [];
        } catch (error) {
            console.error(`SerpApi error:`, error);
            return [];
        }
    };

    // Try regional first
    let shoppingResults = [];
    let isRegional = false;

    if (location) {
        shoppingResults = await performSearch(location);
        isRegional = shoppingResults.length > 0;
    }

    // Fallback to global if nothing found or no location
    if (shoppingResults.length === 0) {
        shoppingResults = await performSearch();
        isRegional = false;
    }

    if (shoppingResults.length === 0) {
        return [{
            store_name: "Não encontrado",
            price: 0,
            store_contact: "N/A",
            is_cheapest: true,
            product_url: "#",
            is_regional: false
        }];
    }

    // Map and sort results
    const results = shoppingResults.slice(0, 5).map((result: any) => {
        const storeName = result.source || "Loja Desconhecida";
        // Create a Google Maps search URL for the store + location
        const searchLocation = location ? ` ${location}` : "";
        const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(storeName + searchLocation)}`;

        return {
            store_name: storeName,
            price: result.extracted_price || 0,
            store_contact: "Ver no Maps",
            product_url: result.link,
            maps_url: mapsUrl,
            is_cheapest: false,
            is_regional: isRegional
        };
    });

    // Sort by price and mark the cheapest
    results.sort((a: any, b: any) => a.price - b.price);
    if (results.length > 0) results[0].is_cheapest = true;

    return results;
}

export async function POST(req: Request) {
    try {
        const { items, location } = await req.json();

        if (!items || !Array.isArray(items)) {
            return NextResponse.json({ error: 'Items must be an array' }, { status: 400 });
        }

        // We process items in sequence or small batches to avoid hitting SerpApi rate limits or heavy costs
        // For this MVP, we'll do them in parallel with a slice limit
        const processedResults = await Promise.all(
            items.slice(0, 10).map(async (item: any) => {
                const findings = await searchRealPrices(item.description, location);
                return {
                    item: item.description,
                    findings: findings.length > 0 ? findings : [{ store_name: "Não encontrado", price: "---", store_contact: "---" }]
                };
            })
        );

        return NextResponse.json({ results: processedResults });
    } catch (error) {
        console.error('Scrape API Error:', error);
        return NextResponse.json({ error: 'Failed to scrape' }, { status: 500 });
    }
}
