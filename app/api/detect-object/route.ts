import { NextRequest, NextResponse } from 'next/server';
import { yoloDetector } from '../../lib/yolo-detector';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const image = formData.get('image') as File;
    
    if (!image) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    console.log('Image received:', image.name, image.size, image.type);

    // Convert image to buffer for YOLO
    const bytes = await image.arrayBuffer();
    const buffer = Buffer.from(bytes);

    console.log('Running YOLO detection on image buffer...');
    
    // Use YOLO for object detection
    const detectionResult = await yoloDetector.detectObjects(buffer, image.type);
    
    console.log('YOLO detection completed:', detectionResult.objects.length, 'objects found');

    return NextResponse.json(detectionResult);
  } catch (error) {
    console.error('Error detecting objects:', error);
    return NextResponse.json(
      { error: 'Failed to detect objects' }, 
      { status: 500 }
    );
  }
}
