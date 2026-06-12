import { uploadImageToCloudinary } from '@/app/utils/cloudnaryHandler';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/prisma'; // sesuaikan path
import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const photoFile = formData.get('photo');
    const session = await getServerSession(authOptions);
       if (!session || !session.user?.email) {
         return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
       }

    if (!photoFile || typeof photoFile === 'string') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const buffer = Buffer.from(await photoFile.arrayBuffer());

    const uploadRes = await uploadImageToCloudinary(buffer, {
      folder: 'users/profile-photo',
    });

    const updatedUser = await prisma.user.update({
      where: { email: session.user.email },
      data: { image: uploadRes.secure_url },
    });

    return NextResponse.json({
      message: 'Photo uploaded & saved successfully',
      url: updatedUser.image,
    });
  } catch (error) {
    console.error('[UPLOAD_PHOTO_ERROR]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { searchParams } = new URL(req.url);

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { image: true },
    });

    if (!user?.image) {
      return NextResponse.json({ error: 'Photo not found' }, { status: 404 });
    }

    return NextResponse.json({
      photo: user.image,
    });
  } catch (error) {
    console.error('[GET_PHOTO_ERROR]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
