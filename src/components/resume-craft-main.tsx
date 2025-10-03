'use client';

import { useState } from 'react';
import EditorPanel from './editor-panel';
import ResumePreview from './resume-preview';
import { Card, CardContent } from './ui/card';

const defaultResume = `John Doe
(123) 456-7890 | john.doe@email.com | linkedin.com/in/johndoe | San Francisco, CA

## Professional Summary
Detail-oriented and results-driven software engineer with 5+ years of experience in designing, developing, and implementing innovative software solutions. Proven ability to lead projects, mentor junior developers, and collaborate effectively with cross-functional teams to deliver high-quality products.

## Experience
### Senior Software Engineer | 2020-01-01 - Present
#### Tech Solutions Inc. | San Francisco, CA
* Led a team of 5 engineers in developing a new customer-facing analytics dashboard, resulting in a 20% increase in user engagement.
* Engineered and implemented a scalable microservices architecture using Node.js, and Docker, improving system reliability by 30%.
* Optimized application performance by identifying and resolving bottlenecks, which decreased page load times by 40%.

### Software Engineer | 2018-06-01 - 2019-12-31
#### Innovate Corp. | New York, NY
* Developed and maintained features for a large-scale e-commerce platform using React and Redux.
* Wrote unit and integration tests, increasing code coverage from 60% to 85%.
* Collaborated with product managers and designers to translate requirements into technical specifications.

## Education
### Bachelor of Science in Computer Science | 2014-09-01 - 2018-05-31
#### University of California, Berkeley | Berkeley, CA
* GPA: 3.8/4.0
* Relevant Coursework: Data Structures, Algorithms, Web Development, Database Systems.

## Skills
* **Languages:** JavaScript (ES6+), TypeScript, Python, HTML/CSS
* **Frameworks:** React, Node.js, Express.js, Next.js
* **Databases:** PostgreSQL, MongoDB, Redis
* **Tools:** Git, Docker, Kubernetes, Webpack, Jest, CI/CD
`;

const defaultJobDescription = `Job Title: Frontend Engineer

We are looking for a skilled Frontend Engineer to join our dynamic team. The ideal candidate will have a passion for creating beautiful and performant user interfaces.

Responsibilities:
- Develop new user-facing features using React.js
- Build reusable components and front-end libraries for future use
- Translate designs and wireframes into high-quality code
- Optimize components for maximum performance across a vast array of web-capable devices and browsers

Qualifications:
- Strong proficiency in JavaScript, including DOM manipulation and the JavaScript object model
- Thorough understanding of React.js and its core principles
- Experience with popular React.js workflows (such as Flux or Redux)
- Familiarity with newer specifications of EcmaScript
- Experience with data structure libraries (e.g., Immutable.js)
- Knowledge of modern authorization mechanisms, such as JSON Web Token
- Familiarity with modern front-end build pipelines and tools
- Experience with common front-end development tools such as Babel, Webpack, NPM, etc.
- A knack for benchmarking and optimization
- Familiarity with code versioning tools such as Git
`;

export default function ResumeCraftMain() {
  const [resumeText, setResumeText] = useState(defaultResume);
  const [jobDescription, setJobDescription] = useState(defaultJobDescription);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <EditorPanel
        resumeText={resumeText}
        setResumeText={setResumeText}
        jobDescription={jobDescription}
        setJobDescription={setJobDescription}
      />
      <div className="lg:sticky top-8">
        <Card className="h-auto lg:max-h-[calc(100vh-6rem)] overflow-hidden">
            <CardContent className="p-2 sm:p-4 md:p-6 h-full overflow-auto">
                <ResumePreview resumeText={resumeText} />
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
