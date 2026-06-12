import CoursesService from "../../../services/mongodb/courses/CoursesService";
import CourseValidator from "@/app/validator/courses";
import { uploadImageToCloudinary, extractPublicId, destroyImageFile } from "../../../utils/cloudinaryHandler";
import { createResponse, handleError } from "@/app/utils/responseHandler";

const coursesService = new CoursesService();

export async function GET(req, { params }) {
  try {
    const { courseId } = await params;
    
    const course = await coursesService.getCourseById(courseId);

    return createResponse('success', {
      data: {
        course
      }
    });
  } catch (error) {
    return handleError(error);   
  }
}

export async function PUT(req, { params }) {
  try {
    const formData = await req.formData();

    const thumbnailFile = formData.get('thumbnail_img');
    const bannerFile = formData.get('banner_img');

    let thumbnailRes = null;
    let bannerRes = null;

    if (thumbnailFile && typeof thumbnailFile !== 'string') {
      const thumbnailBuffer = Buffer.from(await thumbnailFile.arrayBuffer());
      thumbnailRes = await uploadImageToCloudinary(thumbnailBuffer, {
        folder: 'courses/thumbnail'
      });
    }

    if (bannerFile && typeof bannerFile !== 'string') {
      const bannerBuffer = Buffer.from(await bannerFile.arrayBuffer());
      bannerRes = await uploadImageToCloudinary(bannerBuffer, {
        folder: 'courses/banner'
      });
    }

    const payload = {
      title: formData.get('title'),
      description: formData.get('description'),
      language: formData.get('language'),
      tier: parseInt(formData.get('tier')),
      lecturer: formData.get('lecturer'),
    };

    CourseValidator.validateCoursePayload(payload);

    const { courseId } = await  params;

    const course = await coursesService.getCourseById(courseId);
    
    if (thumbnailRes) {
      const thumbnailId = await extractPublicId(course.thumbnail);
      await destroyImageFile(thumbnailId);
      payload.thumbnail = thumbnailRes.secure_url;
    }
    
    if (bannerRes) {
      const bannerId = await extractPublicId(course.banner);
      await destroyImageFile(bannerId);
      payload.banner = bannerRes.secure_url;
    }

    await coursesService.editCourseById(courseId, payload);

    return createResponse('success', {
      message: 'Course berhasil diperbarui'
    });
  } catch (error) {
    return handleError(error);
  }
}


export async function DELETE(req, { params }) {
  try {
    const { courseId } = await params;

    const course = await coursesService.getCourseById(courseId);
    
    const thumbnailId = await extractPublicId(course.thumbnail);
    await destroyImageFile(thumbnailId);
    
    const bannerId = await extractPublicId(course.banner);
    await destroyImageFile(bannerId);

    await coursesService.deleteCourseById(courseId);

    return createResponse('success', {
      message: 'Course berhasil dihapus'
    });
  } catch (error) {
    return handleError(error);
  }
}