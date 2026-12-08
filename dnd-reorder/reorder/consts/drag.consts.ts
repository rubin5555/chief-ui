/** Pointer must move this far before a drag starts, so a click on the handle stays a click. */
export const ACTIVATION_DISTANCE_PX = 5;

/** Within a list, an item passes a neighbour when its leading edge reaches the neighbour's middle,
 *  or this far into a tall neighbour. */
export const PASS_REACH_PX = 40;

export const DROP_ANIMATION = { duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)' };

/** Joins level type and item id into one key, so ids only need to be unique within their level. */
export const ITEM_KEY_SEPARATOR = '␟';

/** Put on <body> during a drag, so the grabbing cursor shows everywhere. */
export const DRAGGING_BODY_CLASS = 'rdnd-dragging';
