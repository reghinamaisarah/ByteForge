import CoursesService from "../../services/mongodb/courses/CoursesService";
import CourseValidator from "@/app/validator/courses";
import { uploadImageToCloudinary } from "../../utils/cloudinaryHandler";
import { createResponse, handleError } from "@/app/utils/responseHandler";

const coursesService = new CoursesService();

export async function POST(req) {
  try {
    // const payload = await req.json();
    const formData = await req.formData();
    
    const thumbnailFile = formData.get('thumbnail_img');
    const bannerFile = formData.get('banner_img');
    
    const thumbnailBuffer = Buffer.from(await thumbnailFile.arrayBuffer());
    const bannerBuffer = Buffer.from(await bannerFile.arrayBuffer());

    const thumbnailRes = await uploadImageToCloudinary(thumbnailBuffer, {
      folder: 'courses/thumbnail'
    });
    const bannerRes = await uploadImageToCloudinary(bannerBuffer, {
      folder: 'courses/banner'
    });

    const payload = {
      title: formData.get('title'),
      thumbnail: thumbnailRes.secure_url,
      banner: bannerRes.secure_url,
      description: formData.get('description'),
      language: formData.get('language'),
      tier: parseInt(formData.get('tier')),
      lecturer: formData.get('lecturer'),
    };
    CourseValidator.validateCoursePayload(payload);
    
    const courseId = await coursesService.addCourse(payload);

    return createResponse('success', {
      message: 'Course berhasil ditambahkan',
      data: {
        courseId
      }
    }, 201);
  } catch (error) {
    return handleError(error);
  }
}

export async function GET() {
  try {
    const courses = await coursesService.getCourses();
    
    return createResponse('success', {
      data: {
        courses
      }
    });
  } catch (error) {
    return handleError(error);
  }
}