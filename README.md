# 📄 CvMate: AI-Powered Resume Builder

CvMate is a smart, modern resume builder designed to help you create, enhance, and optimize your professional resume with the power of AI. Whether you're starting from scratch or importing an existing document, CvMate provides the tools you need to build a standout resume tailored for your next career move.

![CvMate Screenshot](https://storage.googleapis.com/aifire.dev/Images/cvmate-screenshot.png)

## ✨ Key Features

*   **AI-Powered Resume Generation**: Generate a complete, professional resume from just a job title. The AI crafts a plausible name, contact info, summary, skills, experience, and education relevant to the role.
*   **Smart Resume Parsing**: Upload your existing resume in various formats (PDF, DOCX, TXT, or even an image), and the AI will automatically parse it into a structured, editable format.
*   **Multiple Professional Templates**: Choose from a selection of beautifully designed templates, including classic, modern, creative, and technical styles, to find the perfect look.
*   **AI Assistant for Optimization**:
    *   **ATS Score Simulation**: Get a simulated Applicant Tracking System (ATS) score to see how your resume might be evaluated by automated systems.
    *   **AI Keyword Suggestions**: Receive ATS-friendly keywords based on a job description to improve your resume's visibility.
    *   **Personalized Recommendations**: Get AI-powered advice to enhance your resume's content, structure, and overall impact.
*   **Rich Text Editor**: A full-featured WYSIWYG editor allows for easy and intuitive content editing with all the standard formatting tools.
*   **Live Preview**: See your changes reflected instantly in a live preview of your selected template.
*   **Precise PDF Export**: Download your final resume as a pixel-perfect, multi-page PDF, ensuring what you see is what you get.

## 🚀 Technology Stack

CvMate is built with a modern, full-stack technology stack designed for performance and intelligence.

*   **Frontend:**
    *   **Framework**: [Next.js](https://nextjs.org/) (App Router) & [React](https://reactjs.org/)
    *   **Language**: [TypeScript](https://www.typescriptlang.org/)
    *   **UI Components**: [ShadCN UI](https://ui.shadcn.com/) & [Radix UI](https://www.radix-ui.com/)
    *   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
    *   **Rich Text Editor**: [Tiptap](https://tiptap.dev/)

*   **Backend & AI:**
    *   **Generative AI Framework**: [Genkit](https://firebase.google.com/docs/genkit)
    *   **AI Model**: Google Gemini
    *   **Server-side Logic**: Next.js Server Actions

*   **Key Libraries & Tooling:**
    *   **PDF Generation**: [jsPDF](https://github.com/parallax/jsPDF) & [html2canvas](https://html2canvas.hertzen.com/)
    *   **File Parsing**: [Mammoth](https://github.com/mwilliamson/mammoth.js) (for `.docx` files)
    *   **Schema Validation**: [Zod](https://zod.dev/)
    *   **Icons**: [Lucide React](https://lucide.dev/)

## ⚙️ Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

*   Node.js (v18 or later)
*   npm

### Installation & Setup

1.  **Clone the repository:**
    ```sh
    git clone https://github.com/your-username/cvmate.git
    cd cvmate
    ```

2.  **Install NPM packages:**
    ```sh
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env` file in the root of your project and add your Google AI API key:
    ```env
    GEMINI_API_KEY=YOUR_API_KEY_HERE
    ```

4.  **Run the development server:**
    ```sh
    npm run dev
    ```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

## Usage

1.  **Start a New Resume**:
    *   Select a role from the "Select a Role" dropdown to start with a pre-filled template.
    *   Or, choose "Other..." and enter a custom job title to have the AI generate a new resume from scratch.
2.  **Import Your Resume**:
    *   Click "Parse from File" to upload your resume. The AI will read the content and populate the editor.
3.  **Edit and Refine**:
    *   Use the Rich Text Editor to modify your resume content.
    *   Add a job description in the corresponding text area to get tailored AI suggestions.
4.  **Use the AI Assistant**:
    *   Generate **Keywords** to pass through ATS filters.
    *   Get personalized **Recommendations** to improve your content.
    *   Check your **ATS Score** to see how your resume stacks up.
5.  **Choose a Template**:
    *   Select a design from the "Select a Template" dropdown to change the look and feel instantly.
6.  **Download Your Resume**:
    *   Click the "Download PDF" button to get a high-quality PDF of your finished resume.
