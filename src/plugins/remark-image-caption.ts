import type { Root } from 'mdast';
import { visit } from 'unist-util-visit';

// 이미지로 시작하는 문단의 나머지 내용을 figcaption으로 변환한다.
// ![alt](src)
// 출처: [링크](url)
export default function remarkImageCaption() {
  return function (tree: Root) {
    visit(tree, 'paragraph', (node) => {
      const [image, ...caption] = node.children;

      if (image.type !== 'image' || caption.length === 0) {
        return;
      }

      node.data = { ...node.data, hName: 'figure' };
      node.children = [
        image,
        { type: 'emphasis', data: { hName: 'figcaption' }, children: caption },
      ];
    });
  };
}
