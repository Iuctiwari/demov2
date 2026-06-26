import API from '../../lib/api';
import SectionRenderer from '../components/SectionRenderer';
import { notFound } from 'next/navigation';

async function getPage(slug) {
  try {
    const res = await API.get(`/pages/slug/${slug}`);
    return res?.data?.data || res?.data || null;
  } catch (e) { return null; }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return { title: 'Page Not Found' };
  return {
    title:       page.meta_title || page.title,
    description: page.meta_desc  || '',
  };
}

export default async function DynamicPage({ params }) {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) notFound();

  return (
    <>
      {page.sections?.length > 0
        ? page.sections.map(section => (
            <SectionRenderer key={section.id} section={section} />
          ))
        : (
          <div className="min-h-64 flex items-center justify-center py-20">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-gray-900 mb-3">{page.title}</h1>
              {page.content && (
                <div className="prose max-w-3xl mx-auto text-gray-600"
                  dangerouslySetInnerHTML={{ __html: page.content }} />
              )}
            </div>
          </div>
        )
      }
    </>
  );
}
