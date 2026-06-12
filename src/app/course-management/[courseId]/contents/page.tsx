"use client"
import { useRouter } from 'next/navigation';
import { useState, useEffect, use } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import MDEditor to avoid SSR issues
const MDEditor = dynamic(() => import('@uiw/react-md-editor'), { 
  ssr: false,
  loading: () => <div>Loading editor...</div>
});

const generateId = () => `id_${Math.random().toString(36).substr(2, 9)}`;

export default function AddContentPage({ params }: { params: Promise<{ courseId: string }> }) {
  const router = useRouter();
  const { courseId } = use(params);

  const [contentType, setContentType] = useState('TOPIC');

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [markdownContent, setMarkdownContent] = useState('');
  const [questions, setQuestions] = useState([
    {
      id: generateId(),
      questionText: '',
      options: ['', '', '', ''],
      correctAnswer: '',
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    setTitle('');
    setSubtitle('');
    setMarkdownContent('');
    setQuestions([{ id: generateId(), questionText: '', options: ['', '', '', ''], correctAnswer: '' }]);
    setError(null);
    setSuccessMessage('');
  }, [contentType]);

  const handleAddQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: generateId(),
        questionText: '',
        options: ['', '', '', ''],
        correctAnswer: '',
      },
    ]);
  };

  const handleRemoveQuestion = (index) => {
    if (questions.length <= 1) return;
    const newQuestions = questions.filter((_, qIndex) => qIndex !== index);
    setQuestions(newQuestions);
  };

  const handleQuestionChange = (index, field, value) => {
    const newQuestions = [...questions];
    newQuestions[index][field] = value;
    setQuestions(newQuestions);
  };

  const handleOptionChange = (qIndex, optIndex, value) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].options[optIndex] = value;
    setQuestions(newQuestions);
  };

  const handleEditorChange = (value) => {
    setMarkdownContent(value || '');
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setIsLoading(true);
  setError(null);
  setSuccessMessage('');

  if (!courseId) {
    setError("Course ID is missing.");
    setIsLoading(false);
    return;
  }

  // Ensure markdownContent is a string
  let bodyContent = '';
  if (typeof markdownContent === 'string') {
    bodyContent = markdownContent;
  } else if (markdownContent && typeof markdownContent.toString === 'function') {
    bodyContent = markdownContent.toString();
  } else {
    // fallback if it's some object, attempt to JSON stringify safely or reset
    bodyContent = '';
  }

  // Clean questions array
  const cleanQuestions = questions.map(q => ({
    questionText: q.questionText || '',
    options: Array.isArray(q.options)
      ? q.options.filter(opt => typeof opt === 'string' && opt.trim() !== '')
      : [],
    correctAnswer: q.correctAnswer || '',
  }));

  let singlePayloadObject;

  if (contentType === 'TOPIC') {
    singlePayloadObject = {
      title,
      subtitle,
      body: bodyContent,
    };
  } else if (contentType === 'EXAM') {
    singlePayloadObject = {
      title,
      subtitle,
      body: bodyContent,
      questions: cleanQuestions,
    };
  } else {
    setError("Invalid content type.");
    setIsLoading(false);
    return;
  }

  try {
    const response = await fetch(`/api/courses/${courseId}/contents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify([singlePayloadObject]),  // safe now, no cycles
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || `Failed to add ${contentType.toLowerCase()}`);
    }

    setSuccessMessage(`${contentType} added successfully! ID: ${result.data.contentId || 'N/A'}`);
  } catch (err) {
    setError(err.message);
    console.error("Submission error:", err);
  } finally {
    setIsLoading(false);
  }
};

  if (!courseId) {
    return <p>Loading course information or Course ID is missing...</p>;
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h2>Add New Content to Course: {courseId}</h2>

      <div>
        <button
          style={{ backgroundColor: contentType === 'TOPIC' ? '#007bff' : '#f0f0f0', color: contentType === 'TOPIC' ? 'white' : 'black', padding: '10px 15px', marginRight: '10px', cursor: 'pointer' }}
          onClick={() => setContentType('TOPIC')}
        >
          Add Topic
        </button>
        <button
          style={{ backgroundColor: contentType === 'EXAM' ? '#007bff' : '#f0f0f0', color: contentType === 'EXAM' ? 'white' : 'black', padding: '10px 15px', cursor: 'pointer' }}
          onClick={() => setContentType('EXAM')}
        >
          Add Exam
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ border: '1px solid #eee', padding: '15px', marginBottom: '15px', marginTop: '15px' }}>
          <h3>Common Details</h3>
          <label style={{ fontWeight: 'bold', marginTop: '10px', display: 'block' }} htmlFor="title">Title:</label>
          <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} required style={{ display: 'block', margin: '5px 0 10px', padding: '8px', width: '300px', border: '1px solid #ccc' }} />

          <label style={{ fontWeight: 'bold', marginTop: '10px', display: 'block' }} htmlFor="subtitle">Subtitle:</label>
          <input type="text" id="subtitle" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} style={{ display: 'block', margin: '5px 0 10px', padding: '8px', width: '300px', border: '1px solid #ccc' }} />

          <label style={{ fontWeight: 'bold', marginTop: '10px', display: 'block' }} htmlFor="markdownContent">Body Content (Markdown):</label>
          <div style={{ width: '100%', maxWidth: '700px', minHeight: '300px' }}>
            {isClient && (
              <MDEditor
                value={markdownContent}
                onChange={handleEditorChange}
                height={300}
                preview="edit"
                hideToolbar={false}
                data-color-mode="light"
              />
            )}
          </div>
        </div>

        {contentType === 'EXAM' && (
          <div style={{ border: '1px solid #eee', padding: '15px', marginBottom: '15px', marginTop: '15px' }}>
            <h3>Exam Questions</h3>
            {questions.map((q, qIndex) => (
              <div key={q.id || qIndex} style={{ borderLeft: '3px solid #007bff', border: '1px solid #eee', padding: '15px', marginBottom: '15px', marginTop: '15px' }}>
                <label style={{ fontWeight: 'bold', marginTop: '10px', display: 'block' }} htmlFor={`questionText-${qIndex}`}>Question {qIndex + 1}:</label>
                <textarea
                  id={`questionText-${qIndex}`}
                  value={q.questionText}
                  onChange={(e) => handleQuestionChange(qIndex, 'questionText', e.target.value)}
                  rows={3}
                  required
                  style={{ display: 'block', margin: '5px 0 10px', padding: '8px', width: '90%', border: '1px solid #ccc' }}
                />

                <label style={{ fontWeight: 'bold', marginTop: '10px', display: 'block' }}>Options:</label>
                {q.options.map((opt, optIndex) => (
                  <input
                    key={optIndex}
                    type="text"
                    value={opt}
                    onChange={(e) => handleOptionChange(qIndex, optIndex, e.target.value)}
                    placeholder={`Option ${optIndex + 1}`}
                    required={optIndex < 2}
                    style={{ display: 'block', margin: '5px 0 10px', padding: '8px', width: '70%', marginLeft: '20px', border: '1px solid #ccc' }}
                  />
                ))}

                <label style={{ fontWeight: 'bold', marginTop: '10px', display: 'block' }} htmlFor={`correctAnswer-${qIndex}`}>Correct Answer:</label>
                <input
                  type="text"
                  id={`correctAnswer-${qIndex}`}
                  value={q.correctAnswer}
                  onChange={(e) => handleQuestionChange(qIndex, 'correctAnswer', e.target.value)}
                  required
                  style={{ display: 'block', margin: '5px 0 10px', padding: '8px', width: '70%', marginLeft: '20px', border: '1px solid #ccc' }}
                />

                {questions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveQuestion(qIndex)}
                    style={{ padding: '10px 15px', marginTop: '10px', backgroundColor: '#dc3545', color: 'white', cursor: 'pointer' }}
                  >
                    Remove Question {qIndex + 1}
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={handleAddQuestion}
              style={{ padding: '10px 15px', marginTop: '10px', backgroundColor: '#28a745', color: 'white', cursor: 'pointer' }}
            >
              Add Another Question
            </button>
          </div>
        )}

        <hr style={{ margin: '20px 0' }} />

        <button type="submit" disabled={isLoading} style={{ padding: '10px 15px', backgroundColor: '#007bff', color: 'white', fontSize: '1.1em', cursor: isLoading ? 'not-allowed' : 'pointer' }}>
          {isLoading ? 'Submitting...' : `Add ${contentType === 'TOPIC' ? 'Topic' : 'Exam'}`}
        </button>

        {error && <p style={{ color: 'red', marginTop: '10px' }}>Error: {error}</p>}
        {successMessage && <p style={{ color: 'green', marginTop: '10px' }}>{successMessage}</p>}
      </form>
    </div>
  );
}