'use client';

import { useEditor, EditorContent, BubbleMenu } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Link from '@tiptap/extension-link';
import {
  Bold,
  Italic,
  Strikethrough,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Undo,
  Redo,
  Link as LinkIcon,
  ExternalLink,
  Unlink,
} from 'lucide-react';
import { Toggle } from './ui/toggle';
import { Separator } from './ui/separator';
import { useCallback, useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';


const htmlToMarkdown = (html: string): string => {
  // This is a simplified converter. For complex needs, a library is better.
  return html
    .replace(/<p>(.*?)<\/p>/g, '$1\n')
    .replace(/<h2>(.*?)<\/h2>/g, '## $1')
    .replace(/<h3>(.*?)<\/h3>/g, '### $1')
    .replace(/<h4>(.*?)<\/h4>/g, '#### $1')
    .replace(/<strong>(.*?)<\/strong>/g, '**$1**')
    .replace(/<em>(.*?)<\/em>/g, '*$1*')
    .replace(/<s>(.*?)<\/s>/g, '~~$1~~')
    .replace(/<ul>/g, '')
    .replace(/<\/ul>/g, '')
    .replace(/<ol>/g, '')
    .replace(/<\/ol>/g, '')
    .replace(/<li>(.*?)<\/li>/g, (match, content) => {
        // Determine if it's in an ordered list by looking at the parent
        // This is a very simplistic check
        return `* ${content}`;
    })
    .replace(/<a href="(.*?)">(.*?)<\/a>/g, '[$2]($1)')
    .replace(/<br>/g, '\n')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
};


const LinkEditor = ({ editor }: { editor: any }) => {
  const [url, setUrl] = useState(editor.getAttributes('link').href || '');
  
  const handleSetLink = useCallback(() => {
    // If the user clears the input, unset the link
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    // Otherwise, set or update the link
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editor, url]);

  // Update URL state when editor selection changes
  useEffect(() => {
    setUrl(editor.getAttributes('link').href || '');
  }, [editor.state.selection, editor]);


  return (
    <PopoverContent className="w-auto p-0" align="start">
        <div className="flex flex-col gap-2 p-2 bg-background rounded-md shadow-lg border w-64">
        <Input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleSetLink();
                 // Manually close popover is tricky, better to let user click away
            }
            }}
            placeholder="https://example.com"
            className="h-8"
        />
        <div className="flex items-center gap-2">
            <Button onClick={handleSetLink} size="sm" className="flex-1">
                {editor.getAttributes('link').href ? 'Update' : 'Set'} Link
            </Button>
        </div>
        {editor.getAttributes('link').href && <>
            <Separator />
            <a href={editor.getAttributes('link').href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2 rounded-md hover:bg-accent text-sm">
                <ExternalLink className="h-4 w-4" /> Go to page
            </a>
            <Button onClick={() => editor.chain().focus().unsetLink().run()} variant="ghost" size="sm" className="flex items-center gap-2 justify-start p-2 h-auto text-red-600 hover:text-red-600">
                <Unlink className="h-4 w-4" /> Remove link
            </Button>
        </>}
        </div>
    </PopoverContent>
  );
};


const MenuBar = ({ editor }: { editor: any }) => {
  if (!editor) {
    return null;
  }
  
  return (
    <div className="flex items-center gap-1 border border-input rounded-t-md p-2 bg-transparent flex-wrap">
      <Toggle
        size="sm"
        pressed={editor.isActive('bold')}
        onPressedChange={() => editor.chain().focus().toggleBold().run()}
      >
        <Bold className="h-4 w-4" />
      </Toggle>
      <Toggle
        size="sm"
        pressed={editor.isActive('italic')}
        onPressedChange={() => editor.chain().focus().toggleItalic().run()}
      >
        <Italic className="h-4 w-4" />
      </Toggle>
      <Toggle
        size="sm"
        pressed={editor.isActive('strike')}
        onPressedChange={() => editor.chain().focus().toggleStrike().run()}
      >
        <Strikethrough className="h-4 w-4" />
      </Toggle>

       <Popover>
        <PopoverTrigger asChild>
          <Toggle size="sm" pressed={editor.isActive('link')} id="link-popover-trigger">
            <LinkIcon className="h-4 w-4" />
          </Toggle>
        </PopoverTrigger>
        <LinkEditor editor={editor} />
      </Popover>

      <Separator orientation="vertical" className="h-8 mx-1" />
      <Toggle
        size="sm"
        pressed={editor.isActive('heading', { level: 2 })}
        onPressedChange={() =>
          editor.chain().focus().toggleHeading({ level: 2 }).run()
        }
      >
        <Heading2 className="h-4 w-4" />
      </Toggle>
      <Toggle
        size="sm"
        pressed={editor.isActive('heading', { level: 3 })}
        onPressedChange={() =>
          editor.chain().focus().toggleHeading({ level: 3 }).run()
        }
      >
        <Heading3 className="h-4 w-4" />
      </Toggle>
      <Separator orientation="vertical" className="h-8 mx-1" />
      <Toggle
        size="sm"
        pressed={editor.isActive('bulletList')}
        onPressedChange={() => editor.chain().focus().toggleBulletList().run()}
      >
        <List className="h-4 w-4" />
      </Toggle>
      <Toggle
        size="sm"
        pressed={editor.isActive('orderedList')}
        onPressedChange={() =>
          editor.chain().focus().toggleOrderedList().run()
        }
      >
        <ListOrdered className="h-4 w-4" />
      </Toggle>
      <Separator orientation="vertical" className="h-8 mx-1" />
      <Toggle
        size="sm"
        onPressedChange={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().undo()}
      >
        <Undo className="h-4 w-4" />
      </Toggle>
      <Toggle
        size="sm"
        onPressedChange={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().redo()}
      >
        <Redo className="h-4 w-4" />
      </Toggle>
    </div>
  );
};

const RichTextEditor = ({
  content,
  onChange,
}: {
  content: string;
  onChange: (richText: string) => void;
}) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: {
          keepMarks: true,
          keepAttributes: false, 
        },
        orderedList: {
          keepMarks: true,
          keepAttributes: false,
        },
        heading: {
            levels: [2, 3, 4],
        }
      }),
      Placeholder.configure({
        placeholder:
          'Paste your resume here or select a role to start...',
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        validate: href => /^https?:\/\//.test(href),
      }),
    ],
    content: content,
    editorProps: {
      attributes: {
        class:
          'min-h-[400px] w-full rounded-b-md border-x border-b border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 prose dark:prose-invert max-w-full',
      },
    },
    onUpdate({ editor }) {
      onChange(htmlToMarkdown(editor.getHTML()));
    },
  });

  useEffect(() => {
    if (editor && editor.isFocused) {
      return;
    }
    const isSame = htmlToMarkdown(editor?.getHTML() || '') === content;
    if (isSame) {
      return;
    }
    editor?.commands.setContent(content, false);
  }, [content, editor]);

  return (
    <div>
      <MenuBar editor={editor} />
       {editor && <BubbleMenu 
        editor={editor} 
        tippyOptions={{ duration: 100 }} 
        shouldShow={({ editor, from, to }) => {
          // Show bubble menu for links
          return from !== to && editor.isActive('link');
        }}
       >
        <div className="flex flex-col gap-2 p-2 bg-background rounded-md shadow-lg border w-64">
             <a href={editor.getAttributes('link').href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2 rounded-md hover:bg-accent text-sm">
                <ExternalLink className="h-4 w-4" /> Go to page
            </a>
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant="ghost" size="sm" className="flex items-center gap-2 justify-start p-2 h-auto">
                        <LinkIcon className="h-4 w-4" /> Edit link
                    </Button>
                </PopoverTrigger>
                <LinkEditor editor={editor} />
            </Popover>
            <Button onClick={() => editor.chain().focus().unsetLink().run()} variant="ghost" size="sm" className="flex items-center gap-2 justify-start p-2 h-auto text-red-600 hover:text-red-600">
                <Unlink className="h-4 w-4" /> Remove link
            </Button>
        </div>
      </BubbleMenu>}
      <EditorContent editor={editor} />
    </div>
  );
};

export default RichTextEditor;

    