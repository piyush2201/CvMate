
'use client';

import { useEditor, EditorContent, BubbleMenu } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Link from '@tiptap/extension-link';
import Heading from '@tiptap/extension-heading';
import Underline from '@tiptap/extension-underline';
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
  Underline as UnderlineIcon,
  Quote,
  Code,
  Minus,
} from 'lucide-react';
import { Toggle } from './ui/toggle';
import { Separator } from './ui/separator';
import { useCallback, useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';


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
        pressed={editor.isActive('underline')}
        onPressedChange={() => editor.chain().focus().toggleUnderline().run()}
      >
        <UnderlineIcon className="h-4 w-4" />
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
       <Toggle
        size="sm"
        pressed={editor.isActive('blockquote')}
        onPressedChange={() => editor.chain().focus().toggleBlockquote().run()}
      >
        <Quote className="h-4 w-4" />
      </Toggle>
        <Toggle
        size="sm"
        pressed={editor.isActive('codeBlock')}
        onPressedChange={() => editor.chain().focus().toggleCodeBlock().run()}
      >
        <Code className="h-4 w-4" />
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
       <Toggle
        size="sm"
        onPressedChange={() => editor.chain().focus().setHorizontalRule().run()}
      >
        <Minus className="h-4 w-4" />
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
        heading: false, // Disable StarterKit's heading to use our own with IDs
      }),
      Underline,
      Heading.extend({
        addAttributes() {
          return {
            ...this.parent?.(),
            id: {
              default: null,
              parseHTML: element => element.getAttribute('id'),
              renderHTML: attributes => {
                if (!attributes.id) {
                  return {}
                }
                return { id: attributes.id }
              },
            },
          }
        }
      }).configure({ levels: [1, 2, 3, 4] }),
      Placeholder.configure({
        placeholder:
          'Paste your resume here or select a role to start...',
      }),
      Link.configure({
        openOnClick: true,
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
      onChange(editor.getHTML());
    },
    onCreate({ editor }) {
      // Add IDs to H2s on creation
      const transaction = editor.state.tr;
      editor.state.doc.forEach((node, pos) => {
        if (node.type.name === 'heading' && node.attrs.level === 2) {
          const id = `section-${node.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
          if (node.attrs.id !== id) {
            transaction.setNodeMarkup(pos, undefined, { ...node.attrs, id });
          }
        }
      });
      transaction.setMeta('addToHistory', false);
      editor.view.dispatch(transaction);
    },
  });

  useEffect(() => {
    if (editor) {
      const handleTransaction = () => {
        const transaction = editor.state.tr;
        let modified = false;
        editor.state.doc.forEach((node, pos) => {
            if (node.type.name === 'heading' && node.attrs.level === 2) {
                const id = `section-${node.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
                if (node.attrs.id !== id) {
                    transaction.setNodeMarkup(pos, undefined, { ...node.attrs, id });
                    modified = true;
                }
            }
        });
        if (modified) {
            transaction.setMeta('addToHistory', false);
            editor.view.dispatch(transaction);
        }
      }
      editor.on('transaction', handleTransaction);
      return () => editor.off('transaction', handleTransaction);
    }
  }, [editor]);

  // This effect ensures that if the content prop changes from the outside
  // (e.g., loading a template), the editor's content is updated.
  // It prevents a feedback loop by checking if the content is truly different.
  useEffect(() => {
    if (!editor || !editor.isEditable) {
      return;
    }
    const editorContent = editor.getHTML();
    if (content !== editorContent) {
      editor.commands.setContent(content, false);
    }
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
