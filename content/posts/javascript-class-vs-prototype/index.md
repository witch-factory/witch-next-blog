---
title: JS 탐구생활 - 클래스와 프로토타입
date: "2026-11-30T00:00:00Z"
description: "class는 프로토타입의 문법적 설탕일 뿐일까?"
tags: ["javascript"]
---

# 시작

4년쯤 전 네카라쿠배 중 한 곳의 인턴 면접을 볼 기회를 얻었다. 내가 개발을 본격적으로 시작한 지 1년 정도 된 때였다. 나는 프로젝트를 한답시고 리액트 기능이나 디버깅 경험들만 머리에 있었는데 막상 면접에 들어가자 JS에 관한 질문이 내게 쏟아졌었다.

당연히 면접을 잔뜩 망쳤다. 내가 개발자로서 한참 부족하다는 걸 느낀 첫 순간이었던 걸로 기억한다. 그 뒤로는 JS 기초에 관한 공부에 힘썼다. 이후 AI가 급부상하면서 코드, 특히 순수한 JS 코드를 손으로 짤 일이 없게 되며 그 지식들은 다시 날아가고 있지만 말이다.

그런데 최근 옛날 자료들을 정리하며 그때 메모해 놓았던 질문들을 좀 찾았다. 옛날 생각 해볼 겸 그중에 제일 먼지쌓여 보이는 주제 하나를 골라 다시금 학습하고 정리해본다.

# 질문 - 프로토타입과 클래스

그때 내가 면접에서 받았던 질문 중 하나는 클래스와 프로토타입이 무엇이며 JS에서 둘의 차이가 뭐냐는 질문이었다.

썩어도 프론트엔드라고 이제는 여러가지가 머릿속에 지나간다. 상속 방식 차이나 빌트인 객체 상속부터 시작해서 `new`나 `static` 같은 기능 차이, private element를 이용한 캡슐화는 물론이고 클래스와 프로토타입의 철학적 기반[^1], 그러나 JS는 그런 깊은 철학적 고찰을 바탕으로 프로토타입을 선택한 게 아니라는 사실[^2] 등등. 이외에 이것저것 잡지식을 더하면 한때는 이것만으로 긴 발표를 할 수 있었을지도 모른다.

하지만 어느새 나도 경력이 생기기도 했고 무엇보다 이런 걸로 개발자를 평가하는 시대가 아니게 되었다. 그럼에도 그때의 아픔은 아직도 생생하니 만약 내가 지금의 사고방식으로 그때 면접관들에게 답을 할 수 있다면-

# 지금 답을 한다면

프로토타입은 JS에서 객체지향과 상속을 구현하는 메커니즘이다. 객체가 객체를 직접 상속한다. 반면 클래스는 객체지향을 구현하는 다른 방식이며 객체의 설계도라 할 수 있는 클래스를 이용한다. 클래스 기반 상속은 이 설계도 사이에서 일어난다.

JS에서도 ES6부터 클래스를 문법적으로 지원하기 시작했다. 다만 Java같이 원래부터 클래스를 지원하는 언어처럼 동작하는 건 아니다. JS의 클래스는 일종의 특수한 함수 객체로서 결국 프로토타입을 기반으로 한다. 그러나 클래스에서는 `new` 없는 호출 차단이나 이후 추가된 `#var`처럼 private element 등 추가 기능을 몇 가지 지원한다.

이런 식으로 답할 거 같다. 여기에 좀더 자세한 설명 그리고 스스로 리마인드할 만한 것들을 몇 가지 더 적는다. 새 시대에 맞게 단순한 지식보다는 의미에 치중하려고 했다.

# 프로토타입 상속

나를 포함해 많은 이들에게 프로토타입 상속은 클래스 상속과 비교를 통해 설명하는 게 더 잘 먹히는 듯 하다. 클래스 기반 상속부터 간단히 이야기해본다.

클래스는 객체의 설계도이며 상속은 이 설계도 사이에서 일어난다. 자식 클래스는 부모 클래스의 정의를 물려받아 확장한 설계도이고 이걸 기반으로 인스턴스를 생성하는 것이다.

일반적으로는 인스턴스를 만들 때 부모 클래스 생성자(보통 `super()`와 같은)를 함께 호출함으로써 이를 실현한다. 물론 자식 클래스에 부모 클래스 정의가 합쳐져 인스턴스가 만들어지기만 하면 방법론은 아무래도 상관없다.

```java
class Parent {
    protected String name;

    Parent(String name) {
        this.name = name;
    }
}

class Child extends Parent {
    Child(String name) {
        super(name); // 슈퍼클래스 생성자 호출
    }

    void greet() {
        System.out.println("안녕하세요. " + name + "입니다.");
    }
}
```

반면 프로토타입 기반 상속에서는 구체적인 객체를 상속한다. 이미 존재하는 객체가 다른 객체의 부모가 된다. 그리고 부모 객체의 속성이나 메서드를 필요로 할 때는 프로토타입 체인을 따라 실제 부모 객체에 접근한다.

즉 위와 같은 코드는 JS 프로토타입으로 비슷하게 쓸 수 있다.

```js
const parent = {
  name:"부모 객체"
};

// child 객체는 parent 객체를 프로토타입으로 가진다
const child = Object.create(parent);
child.greet = function () {
  console.log("안녕하세요. " + this.name + "입니다.");
};
// 이때 child의 속성이나 메서드에 접근하면 자기 자신부터 시작해 프로토타입 체인을 따라간다
// 즉 아직 정의되지 않은 child.name에 접근하면 프로토타입인 parent의 name인 "부모 객체"에 이른다
```

이때 프로토타입 체인이란 객체의 내부 슬롯인 `[[Prototype]]`[^3]을 따라갔을 때 나오는 객체들을 의미한다. `Object.create`가 바로 특정 객체를 `[[Prototype]]`을 통해 가리키는 새로운 객체를 생성하는 함수이다.

프로토타입을 이용한 상속은 클래스와 달리, 프로토타입 체인을 통해 메서드와 속성에 접근하도록 함으로써 구현된다. 설계도끼리 합치는 게 아니라 자신에게 없는 속성을 프로토타입 체인을 따라가며 읽는 거라는 점에서 위임에 더 가깝다고 할 수도 있겠다.

# JS의 클래스는 결국 프로토타입 기반이다

JS도 ES6부터 클래스 문법을 지원하기 시작했다. 가령 위의 프로토타입 기반 코드는 ES6부터는 클래스로 비슷하게 쓸 수 있다.

```js
class Parent {
  constructor() {
    this.name = "부모 객체";
  }
}

class Child extends Parent {
  constructor() {
    super();
  }

  greet() {
    console.log("안녕하세요. " + this.name + "입니다.");
  }
}
```

## 클래스에 대한 위화감

나도 당연히 이걸 알고 있었다. 하지만 JS 기반으로 일하고 공부도 하는 시간이 늘어날수록, 이렇게 완전히 새로운 객체지향이 JS에 생겼다는 게 어딘가 이상했다.

첫번째로 JS의 클래스는 프로토타입의 문법적 설탕과 같다는 말을 꽤 주워들었다. 아무 맥락도 없이 이런 말이 돌지는 않았을 거란 생각을 했다. 지금 찾아보니 [ES6 Class는 단지 prototype 상속의 문법설탕일 뿐인가?](https://roy-jung.github.io/161007_is-class-only-a-syntactic-sugar/)에서 그런 말의 출처들도 볼 수 있다.

두번째로는 JS가 갑자기 새로운 뭔가를 도입하기 어려운 언어라는 걸 내가 알게 되었다. JS는 거의 모든 브라우저의 기반이기 때문에 하위 호환성을 엄청나게 중시하고, Babel이나 폴리필을 비롯해 호환성을 위한 도구들도 아주 많다.

원래도 알고 있었지만 나는 JS의 역사나 맥락 등에 관심을 가지면서 이 JS의 하위호환성 중시를 훨씬 더 깊이 깨달았다. 클래스도 기존 JS의 어디에도 뿌리가 없는 새로운 방식일 리가 없다.

이러한 사고를 기반으로 찾아보았다. 역시나였다. 결론부터 말한다면 JS의 클래스가 단순한 문법적 설탕이라고 하기에는 어렵지만 프로토타입 기반은 맞다.

## 문법과 명세 분석

JS에서의 클래스는 특별한 형태의 함수로서 생성자 함수와 그 프로토타입 객체를 한번에 정의한다. 명세상으로도 프로토타입이 잘 정의된 생성자 함수를 반환할 뿐이다.

부가적인 기능이 있긴 해도 근본적으로는 프로토타입 기반이라는 뜻이다.

원래도 생성자 함수를 이용해 클래스 상속을 흉내낼 수는 있었다. 그러나 복잡하고 실수할 가능성도 높았다. 대략 이런 식이었다.

```js
// 브릿지 패턴이라든가 다른 편의함수 등 여러 기법들이 있지만 이 글의 범위가 아니므로 생략한다. 코드 자체는 별로 중요하지 않으니 넘겨도 된다.
// 필요하다면 2010년대 초반의 JS 실용서 중 유명했던 것들을 골라 보면 웬만하면 나와 있다.
// 핵심은 상속 하나를 위해 이렇게 꽤 많은 형식이 필요했다는 사실이다.
function Child(name) {
  Parent.call(this, name); // super()같은 역할
}
Child.prototype = Object.create(Parent.prototype);
Child.prototype.constructor = Child;
```

그리고 오늘날의 클래스 정의가 하는 일도 이와 비슷하다. 명세에서 클래스 정의가 어떻게 처리되는지 정의하는 건 `ClassDefinitionEvaluation`[^4]인데 이게 하는 일을 뜯어보면 다음과 같기 때문이다.

1. 부모 클래스의 `prototype`을 내부 슬롯 `[[Prototype]]`으로 갖는 객체 `proto`를 만든다.
2. 생성자 함수 F를 만든다. 그리고 위의 `F.prototype = proto`와 `F.prototype.constructor = F`와 같은 동작을 수행한다.
3. 클래스에 정의된 메서드들을 `proto`에 정의한다.
4. 생성자 함수 `F`를 반환한다.

그리고 명세를 따라가 보면 클래스 인스턴스를 다르게 대하는 부분이 어디에도 없다. 이후에 설명할 몇 가지, 클래스에 붙는 기능들이 있으나 함수 혹은 객체의 내부 슬롯을 통해 동작할 뿐이다.

# 클래스의 부가 기능들

앞서 클래스는 생성자 함수와 그 프로토타입 객체를 한번에 정의해 준다고 했다. 하지만 이러면 정말로 문법적 설탕에서 끝이었을 것이다.

클래스가 만든 생성자 함수에는 내부 슬롯이 몇 가지 붙고 이게 클래스의 약간의 차이를 만든다. 다만 주의할 점은 클래스가 완전히 다른 기반 위에 놓여 있는 게 아니라는 건 여전하다는 사실이다.

이제부터 보겠지만, '현재로서 클래스를 통해서만 이용할 수 있는' 기능들이지 아예 다른 기반 위에 놓여 있는 건 아니다. 기존에 있던 요소들의 내부 슬롯을 추가해 이용할 뿐이다.

## 생성자 강제

JS의 생성자에 대해 잠깐 되돌아보자. JS에서는 원래 모든 함수가 `new`를 붙여 호출하면 생성자로 쓰일 수 있었다. 하지만 특정한 함수가 생성자로만 쓰이도록 강제할 수 있는 방법은 없었다.[^5]

![isClassConstructor](./is-class-constructor.png)

클래스가 만든 생성자 함수의 경우 위와 같은 `[[IsClassConstructor]]` 내부 슬롯이 true가 된다. 이게 true인 함수가 만약 `new`를 통하지 않고 호출될 경우 바로 `TypeError`가 발생한다.

이 `[[IsClassConstructor]]` 슬롯은 참고로 클래스뿐 아니라 JS의 모든 사용자 정의 함수 객체에 정의되어 있다.[^6] 클래스가 아예 새로운 기반 위에 놓인 건 아니라는 뜻이다.

## private 필드

내가 JS를 처음 배우던 2021년에만 해도 JS의 클래스에는 접근 제한자가 없었다. TS에서만 쓸 수 있었다. 그런데 ES2022부터 `#`로 시작하는 private element 기능이 JS에 도입되었다. 기존에는 Python과 같이 `_var` 식의 언더바로 시작하는 변수명을 관례적으로 private처럼 쓴 걸로 안다.

어쨌든 클래스 내부에 `#`로 시작하는 필드를 정의하면 클래스 선언 내부에서만 접근할 수 있다. `Object.defineProperty`나 여타 속성 정의 방법으로는 만들 수 없고 클래스 문법을 통해서만 만들 수 있다.

```js
class Person {
  #name;

  constructor(name) {
    this.#name = name;
  }
}
```

그러나 클래스를 통해서 만들 수 있는 것과 클래스 인스턴스만을 위한 기능이라는 건 다른 말이다. 이 private element들은 객체의 `[[PrivateElements]]`라는 내부 슬롯에 저장된다. 그리고 이 슬롯은 클래스 인스턴스뿐 아니라 모든 객체에 붙어 있다. [^7] 이걸 채울 방법이 현재로서는 클래스 문법뿐일 뿐이다.

생성자 강제에서와 마찬가지로 기존에 있던 것들에 속성이 붙고 그걸 이용하는 것일 뿐이었다.

# 참고

MDN, Classes https://developer.mozilla.org/ko/docs/Web/JavaScript/Reference/Classes

MDN, Private elements https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements

ES6 Class는 단지 prototype 상속의 문법설탕일 뿐인가? https://roy-jung.github.io/161007_is-class-only-a-syntactic-sugar/

ECMAScript 명세 문서 https://tc39.es/ecma262/2025/multipage/

[^1]: 자바스크립트는 왜 프로토타입을 선택했을까, https://medium.com/@limsungmook/%EC%9E%90%EB%B0%94%EC%8A%A4%ED%81%AC%EB%A6%BD%ED%8A%B8%EB%8A%94-%EC%99%9C-%ED%94%84%EB%A1%9C%ED%86%A0%ED%83%80%EC%9E%85%EC%9D%84-%EC%84%A0%ED%83%9D%ED%96%88%EC%9D%84%EA%B9%8C-997f985adb42

[^2]: JS의 소리를 찾아서 - Javascript의 초기 실수와 선택들, https://witch.work/ko/posts/javascript-history-initial-decisions#31-%ED%94%84%EB%A1%9C%ED%86%A0%ED%83%80%EC%9E%85

[^3]: 객체의 내부 슬롯 `[[Prototype]]`과, 생성자 함수가 갖는 속성 `prototype`을 잘 구분하자. 함수의 `prototype` 속성은 해당 함수가 new와 함께 호출되어 생성자로 사용되었을 때, 그 결과로 만들어진 객체가 `[[Prototype]]`으로 갖게 될 속성이다. 이것도 한때 유명한 면접 질문이었고 생성자 함수의 `prototype`과 `Object.create`로 클래스같은 상속을 흉내내는 방법도 한때 유행했다. 그러나 이제 한물갔기에 여기서는 다루지 않는다. 둘의 차이와 사용법을 다루는 지식은 이미 널려 있으니 필요하다면 참고하자.

[^4]: Runtime Semantics: ClassDefinitionEvaluation https://tc39.es/ecma262/2025/multipage/ecmascript-language-functions-and-classes.html#sec-runtime-semantics-classdefinitionevaluation

[^5]: 검증이 불가능했던 건 아니다. ES6부터 지원한 `new.target`을 쓸 수도 있었고 그 이전 버전에서도 다음과 같이 검증 함수를 만들 수 있었다. 아예 언어 차원에서 지원하는 기능이 없었다는 뜻이다.
    ```js
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }

    function Person(name, age) {
      _classCallCheck(this, Person);
      this.name = name;
      this.age = age;
    }
    ```

[^6]: https://tc39.es/ecma262/multipage/ordinary-and-exotic-objects-behaviours.html#sec-ecmascript-function-objects

[^7]: 7.3.1 MakeBasicObject https://tc39.es/ecma262/multipage/abstract-operations.html#sec-makebasicobject