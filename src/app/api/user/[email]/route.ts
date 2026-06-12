import { prisma } from "@/prisma";

export async function GET(
  req: Request,
  context: { params: { email: string } }
) {
  // In Next.js App Router, params are already resolved asynchronously
  const { email } = context.params;
  
  if (!email) {
    return new Response(
      JSON.stringify({ error: "Email parameter is missing" }),
      { status: 400 }
    );
  }

  const decodedEmail = decodeURIComponent(email);

  try {
    // Get user data by email
    const user = await prisma.user.findUnique({
      where: { email: decodedEmail },
      select: { isVerified: true },
    });

    // If no user found
    if (!user) {
      return new Response(
        JSON.stringify({ error: "User not found" }),
        { status: 404 }
      );
    }

    return new Response(JSON.stringify(user), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    return new Response(
      JSON.stringify({ error: "Failed to fetch user data" }),
      { status: 500 }
    );
  }
}